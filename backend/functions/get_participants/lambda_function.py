import json
import boto3
from decimal import Decimal

# Connect to DynamoDB
dynamodb = boto3.resource("dynamodb")

# Existing Participants table
table = dynamodb.Table("EventManagement_Participants")


# Convert DynamoDB Decimal values to JSON
def decimal_to_int(obj):
    if isinstance(obj, Decimal):
        return int(obj)
    raise TypeError


def lambda_handler(event, context):

    try:
        # Get all participants
        response = table.scan()

        participants = response.get("Items", [])

        return {
            "statusCode": 200,
            "body": json.dumps({
                "message": "Participants retrieved successfully",
                "participants": participants
            }, default=decimal_to_int)
        }

    except Exception as e:

        return {
            "statusCode": 500,
            "body": json.dumps({
                "message": "Failed to retrieve participants",
                "error": str(e)
            })
        }