
import json
import boto3
from decimal import Decimal


dynamodb = boto3.resource("dynamodb")

table = dynamodb.Table(
    "EventManagement_Notifications"
)


class DecimalEncoder(json.JSONEncoder):

    def default(self, obj):

        if isinstance(obj, Decimal):
            return float(obj)

        return super().default(obj)


def lambda_handler(event, context):

    try:

        # -------------------------------------------------
        # GET ALL NOTIFICATIONS
        # -------------------------------------------------

        response = table.scan()

        notifications = response.get(
            "Items",
            []
        )

        # Handle DynamoDB pagination
        while "LastEvaluatedKey" in response:

            response = table.scan(
                ExclusiveStartKey=response["LastEvaluatedKey"]
            )

            notifications.extend(
                response.get(
                    "Items",
                    []
                )
            )


        # -------------------------------------------------
        # DETERMINE REQUEST PATH
        # -------------------------------------------------

        path = event.get(
            "rawPath",
            ""
        )

        request_context = event.get(
            "requestContext",
            {}
        )

        http_info = request_context.get(
            "http",
            {}
        )

        request_path = http_info.get(
            "path",
            ""
        )

        # Use whichever path is available
        actual_path = path or request_path

        is_participant_request = (
            "/participant/notifications"
            in actual_path
        )


        # -------------------------------------------------
        # PARTICIPANT NOTIFICATIONS
        # -------------------------------------------------

        if is_participant_request:

            # Get participant ID from query parameter
            query_parameters = event.get(
                "queryStringParameters"
            ) or {}

            participant_id = str(
                query_parameters.get(
                    "participantId",
                    ""
                )
            ).strip()


            # Only return notifications belonging
            # to the logged-in participant
            if participant_id:

                notifications = [
                    item
                    for item in notifications
                    if (
                        str(
                            item.get(
                                "recipientType",
                                ""
                            )
                        ).strip().lower()
                        == "participant"

                        and

                        (
                            str(
                                item.get(
                                    "recipientId",
                                    ""
                                )
                            ).strip()
                            == participant_id

                            or

                            str(
                                item.get(
                                    "participantId",
                                    ""
                                )
                            ).strip()
                            == participant_id
                        )
                    )
                ]

            else:

                # No participant ID
                # means no participant notifications
                notifications = []


        # -------------------------------------------------
        # NEWEST FIRST
        # -------------------------------------------------

        notifications.sort(
            key=lambda item: str(
                item.get(
                    "createdAt",
                    ""
                )
            ),
            reverse=True
        )


        # -------------------------------------------------
        # SUCCESS RESPONSE
        # -------------------------------------------------

        return {

            "statusCode": 200,

            "headers": {

                "Content-Type":
                    "application/json",

                "Access-Control-Allow-Origin":
                    "*",

                "Access-Control-Allow-Headers":
                    "Content-Type,Authorization",

                "Access-Control-Allow-Methods":
                    "GET,OPTIONS"

            },

            "body": json.dumps(
                {
                    "notifications":
                        notifications
                },
                cls=DecimalEncoder
            )

        }


    except Exception as error:

        print(
            "Error loading notifications:",
            str(error)
        )


        # -------------------------------------------------
        # ERROR RESPONSE
        # -------------------------------------------------

        return {

            "statusCode": 500,

            "headers": {

                "Content-Type":
                    "application/json",

                "Access-Control-Allow-Origin":
                    "*",

                "Access-Control-Allow-Headers":
                    "Content-Type,Authorization",

                "Access-Control-Allow-Methods":
                    "GET,OPTIONS"

            },

            "body": json.dumps(
                {
                    "message":
                        "Unable to load notifications.",
                    "error":
                        str(error)
                }
            )

        }

