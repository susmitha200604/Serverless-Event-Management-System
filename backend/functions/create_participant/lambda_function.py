import json
import boto3
from datetime import datetime, timezone

dynamodb = boto3.resource("dynamodb")

table = dynamodb.Table("EventManagement_Participants")


def response(status_code, body):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "Content-Type",
            "Access-Control-Allow-Methods": "POST,OPTIONS"
        },
        "body": json.dumps(body)
    }


def lambda_handler(event, context):

    try:

        # Handle CORS preflight
        method = (
            event.get("requestContext", {})
            .get("http", {})
            .get("method", "")
        )

        if method == "OPTIONS":
            return response(200, {
                "message": "OK"
            })

        # Read body
        body = event.get("body", {})

        if isinstance(body, str):
            body = json.loads(body)

        # Get participant details
        participant_id = str(
            body.get("participantId", "")
        ).strip()

        name = str(
            body.get("name", "")
        ).strip()

        email = str(
            body.get("email", "")
        ).strip().lower()

        password = str(
            body.get("password", "")
        )

        phone = str(
            body.get("phone", "")
        ).strip()

        college = str(
            body.get("college", "")
        ).strip()

        department = str(
            body.get("department", "")
        ).strip()

        college_id = str(
            body.get("collegeId", "")
        ).strip()

        # Validate required fields
        if not participant_id:
            return response(400, {
                "message": "Participant ID is required."
            })

        if not name:
            return response(400, {
                "message": "Name is required."
            })

        if not email:
            return response(400, {
                "message": "Email is required."
            })

        if not password:
            return response(400, {
                "message": "Password is required."
            })

        if not phone:
            return response(400, {
                "message": "Phone number is required."
            })

        if not college:
            return response(400, {
                "message": "College name is required."
            })

        if not department:
            return response(400, {
                "message": "Department is required."
            })

        if not college_id:
            return response(400, {
                "message": "College ID is required."
            })

        # Check whether email already exists
        result = table.scan(
            ProjectionExpression="participantId, email"
        )

        existing_participants = result.get(
            "Items",
            []
        )

        while "LastEvaluatedKey" in result:

            result = table.scan(
                ExclusiveStartKey=result["LastEvaluatedKey"],
                ProjectionExpression="participantId, email"
            )

            existing_participants.extend(
                result.get("Items", [])
            )

        for existing in existing_participants:

            existing_email = str(
                existing.get("email", "")
            ).strip().lower()

            if existing_email == email:

                return response(409, {
                    "message":
                        "An account with this email already exists."
                })

        # Create participant
        item = {
            "participantId": participant_id,
            "name": name,
            "email": email,
            "password": password,
            "phone": phone,
            "college": college,
            "department": department,
            "collegeId": college_id,
            "registeredEvents": [],
            "createdAt": datetime.now(
                timezone.utc
            ).isoformat()
        }

        # Save to DynamoDB
        table.put_item(
            Item=item,
            ConditionExpression="attribute_not_exists(participantId)"
        )

        return response(201, {
            "message":
                "Participant account created successfully.",
            "participant": item
        })

    except dynamodb.meta.client.exceptions.ConditionalCheckFailedException:

        return response(409, {
            "message":
                "Participant ID already exists. Please try again."
        })

    except Exception as e:

        print(
            "Create participant error:",
            str(e)
        )

        return response(500, {
            "message":
                "Failed to create participant account.",
            "error": str(e)
        })