import json
import boto3

# Connect to DynamoDB
dynamodb = boto3.resource("dynamodb")

# Existing Events table
table = dynamodb.Table("EventManagement_Events")


def lambda_handler(event, context):

    try:
        # Get request body
        body = event.get("body", {})

        # Convert JSON string to dictionary
        if isinstance(body, str):
            body = json.loads(body)

        # Get event ID
        event_id = body.get("eventId")

        if not event_id:
            return {
                "statusCode": 400,
                "body": json.dumps({
                    "message": "eventId is required"
                })
            }

        # Delete event
        response = table.delete_item(
            Key={
                "eventId": event_id
            },
            ReturnValues="ALL_OLD"
        )

        # Check whether event existed
        deleted_event = response.get("Attributes")

        if not deleted_event:
            return {
                "statusCode": 404,
                "body": json.dumps({
                    "message": "Event not found"
                })
            }

        return {
            "statusCode": 200,
            "body": json.dumps({
                "message": "Event deleted successfully",
                "eventId": event_id
            })
        }

    except Exception as e:

        return {
            "statusCode": 500,
            "body": json.dumps({
                "message": "Failed to delete event",
                "error": str(e)
            })
        }