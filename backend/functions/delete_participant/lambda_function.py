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

        # Delete participant
        response = table.delete_item(
            Key={
                "participantId": participant_id
            },
            ReturnValues="ALL_OLD"
        )

        # Check if participant existed
        deleted_participant = response.get("Attributes")

        if not deleted_participant:
            return {
                "statusCode": 404,
                "body": json.dumps({
                    "message": "Participant not found"
                })
            }

        return {
            "statusCode": 200,
            "body": json.dumps({
                "message": "Participant deleted successfully",
                "participantId": participant_id
            })
        }

    except Exception as e:

        return {
            "statusCode": 500,
            "body": json.dumps({
                "message": "Failed to delete participant",
                "error": str(e)
            })
        }