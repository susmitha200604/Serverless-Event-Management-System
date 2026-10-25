import json
import boto3
import hashlib

dynamodb = boto3.resource("dynamodb")

TABLE_NAME = "EventManagement_Participants"

table = dynamodb.Table(TABLE_NAME)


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

        # Handle browser CORS preflight
        if event.get("requestContext", {}).get("http", {}).get("method") == "OPTIONS":
            return response(200, {
                "message": "OK"
            })

        # Read request body
        body = event.get("body", {})

        if isinstance(body, str):
            body = json.loads(body)

        email = str(
            body.get("email", "")
        ).strip().lower()

        password = str(
            body.get("password", "")
        ).strip()

        # Validate input
        if not email or not password:

            return response(400, {
                "message": "Email and password are required."
            })

        # Get participants
        result = table.scan()

        participants = result.get(
            "Items",
            []
        )

        # Continue scanning if required
        while "LastEvaluatedKey" in result:

            result = table.scan(
                ExclusiveStartKey=
                    result["LastEvaluatedKey"]
            )

            participants.extend(
                result.get("Items", [])
            )

        # Find participant
        participant = None

        for item in participants:

            item_email = str(
                item.get("email", "")
            ).strip().lower()

            item_password = str(
                item.get("password", "")
            ).strip()

            if (
                item_email == email
                and item_password == password
            ):

                participant = item
                break

        # Invalid login
        if not participant:

            return response(401, {
                "message": "Invalid email or password."
            })

        # Successful login
        return response(200, {

            "message": "Login successful.",

            "participant": {

                "participantId":
                    participant.get(
                        "participantId",
                        ""
                    ),

                "name":
                    participant.get(
                        "name",
                        participant.get(
                            "participantName",
                            "Participant"
                        )
                    ),

                "email":
                    participant.get(
                        "email",
                        ""
                    ),

                "phone":
                    participant.get(
                        "phone",
                        ""
                    ),

                "college":
                    participant.get(
                        "college",
                        ""
                    ),

                "department":
                    participant.get(
                        "department",
                        ""
                    ),

                "collegeId":
                    participant.get(
                        "collegeId",
                        ""
                    )
            }

        })

    except Exception as e:

        print(
            "Participant login error:",
            str(e)
        )

        return response(500, {
            "message": "Internal server error.",
            "error": str(e)
        })