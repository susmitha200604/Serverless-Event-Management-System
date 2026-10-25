import json
import boto3

# Connect to DynamoDB
dynamodb = boto3.resource("dynamodb")

# Existing Participants table
table = dynamodb.Table("EventManagement_Participants")


def lambda_handler(event, context):

    try:
        # Get request body
        body = event.get("body", {})

        # Convert JSON string to dictionary
        if isinstance(body, str):
            body = json.loads(body)

        # Get participant ID
        participant_id = body.get("participantId")

        if not participant_id:
            return {
                "statusCode": 400,
                "body": json.dumps({
                    "message": "participantId is required"
                })
            }

        # Update participant
        response = table.update_item(
            Key={
                "participantId": participant_id
            },

            UpdateExpression="""
                SET #participantName = :name,
                    email = :email,
                    phone = :phone,
                    college = :college
            """,

            ExpressionAttributeNames={
                "#participantName": "name"
            },

            ExpressionAttributeValues={
                ":name": body.get("name"),
                ":email": body.get("email"),
                ":phone": body.get("phone"),
                ":college": body.get("college")
            },

            ReturnValues="ALL_NEW"
        )

        return {
            "statusCode": 200,
            "body": json.dumps({
                "message": "Participant updated successfully",
                "participant": response.get("Attributes")
            }, default=str)
        }

    except Exception as e:

        return {
            "statusCode": 500,
            "body": json.dumps({
                "message": "Failed to update participant",
                "error": str(e)
            })
        }