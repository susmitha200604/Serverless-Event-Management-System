import json
import boto3
from datetime import datetime, timezone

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

        # Current timestamp
        current_time = datetime.now(timezone.utc).isoformat()

        # Update event
        response = table.update_item(
            Key={
                "eventId": event_id
            },

            UpdateExpression="""
                SET eventName = :eventName,
                    description = :description,
                    category = :category,
                    #eventDate = :eventDate,
                    #eventTime = :eventTime,
                    venue = :venue,
                    #capacity = :capacity,
                    availableSeats = :availableSeats,
                    registrationStatus = :registrationStatus,
                    updatedAt = :updatedAt
            """,

            ExpressionAttributeNames={
                "#eventDate": "date",
                "#eventTime": "time",
                "#capacity": "capacity"
            },

            ExpressionAttributeValues={
                ":eventName": body.get("eventName"),
                ":description": body.get("description"),
                ":category": body.get("category"),
                ":eventDate": body.get("date"),
                ":eventTime": body.get("time"),
                ":venue": body.get("venue"),
                ":capacity": int(body.get("capacity")),
                ":availableSeats": int(body.get("availableSeats")),
                ":registrationStatus": body.get(
                    "registrationStatus",
                    "open"
                ),
                ":updatedAt": current_time
            },

            ReturnValues="ALL_NEW"
        )

        return {
            "statusCode": 200,
            "body": json.dumps({
                "message": "Event updated successfully",
                "event": response.get("Attributes")
            }, default=str)
        }

    except Exception as e:

        return {
            "statusCode": 500,
            "body": json.dumps({
                "message": "Failed to update event",
                "error": str(e)
            })
        }