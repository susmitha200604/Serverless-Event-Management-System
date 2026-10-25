import json
import boto3
from decimal import Decimal

# Connect to DynamoDB
dynamodb = boto3.resource("dynamodb")

# Connect to existing Events table
table = dynamodb.Table("EventManagement_Events")


# Convert DynamoDB Decimal values to JSON-compatible numbers
def decimal_to_int(obj):
    if isinstance(obj, Decimal):
        return int(obj)
    raise TypeError


def lambda_handler(event, context):

    try:
        # Get all events from DynamoDB
        response = table.scan()

        events = response.get("Items", [])

        return {
            "statusCode": 200,
            "body": json.dumps({
                "message": "Events retrieved successfully",
                "events": events
            }, default=decimal_to_int)
        }

    except Exception as e:

        return {
            "statusCode": 500,
            "body": json.dumps({
                "message": "Failed to retrieve events",
                "error": str(e)
            })
        }