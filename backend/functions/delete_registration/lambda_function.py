import json
import boto3

# Connect to DynamoDB
dynamodb = boto3.resource("dynamodb")

# Existing Registrations table
table = dynamodb.Table("EventManagement_Registrations")


def lambda_handler(event, context):

    try:
        # Get request body
        body = event.get("body", {})

        # Convert JSON string to dictionary
        if isinstance(body, str):
            body = json.loads(body)

        # Get registration ID
        registration_id = body.get("registrationId")

        if not registration_id:
            return {
                "statusCode": 400,
                "body": json.dumps({
                    "message": "registrationId is required"
                })
            }

        # Delete registration
        response = table.delete_item(
            Key={
                "registrationId": registration_id
            },
            ReturnValues="ALL_OLD"
        )

        # Check whether registration existed
        deleted_registration = response.get("Attributes")

        if not deleted_registration:
            return {
                "statusCode": 404,
                "body": json.dumps({
                    "message": "Registration not found"
                })
            }

        return {
            "statusCode": 200,
            "body": json.dumps({
                "message": "Registration deleted successfully",
                "registrationId": registration_id
            })
        }

    except Exception as e:

        return {
            "statusCode": 500,
            "body": json.dumps({
                "message": "Failed to delete registration",
                "error": str(e)
            })
        }