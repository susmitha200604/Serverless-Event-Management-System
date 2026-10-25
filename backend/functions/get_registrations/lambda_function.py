import json
import boto3
from decimal import Decimal

# =====================================================
# DYNAMODB
# =====================================================

dynamodb = boto3.resource("dynamodb")

table = dynamodb.Table(
    "EventManagement_Registrations"
)


# =====================================================
# DECIMAL CONVERTER
# =====================================================

def decimal_to_int(obj):

    if isinstance(obj, Decimal):
        return int(obj)

    raise TypeError


# =====================================================
# RESPONSE HELPER
# =====================================================

def response(status_code, body):

    return {

        "statusCode": status_code,

        "headers": {

            "Content-Type":
                "application/json",

            "Access-Control-Allow-Origin":
                "*",

            "Access-Control-Allow-Headers":
                "Content-Type",

            "Access-Control-Allow-Methods":
                "OPTIONS,GET"

        },

        "body": json.dumps(
            body,
            default=decimal_to_int
        )

    }


# =====================================================
# LAMBDA HANDLER
# =====================================================

def lambda_handler(event, context):

    try:

        # =================================================
        # HANDLE OPTIONS
        # =================================================

        http_method = (
            event.get("requestContext", {})
            .get("http", {})
            .get("method", "")
            .upper()
        )

        if http_method == "OPTIONS":

            return response(
                200,
                {
                    "message": "CORS OK"
                }
            )


        # =================================================
        # GET QUERY PARAMETERS
        # =================================================

        query_parameters = (
            event.get("queryStringParameters")
            or {}
        )

        participant_id = (
            query_parameters.get(
                "participantId"
            )
        )


        # =================================================
        # GET ALL REGISTRATIONS
        # =================================================

        scan_kwargs = {}

        registrations = []


        while True:

            result = table.scan(
                **scan_kwargs
            )

            registrations.extend(
                result.get(
                    "Items",
                    []
                )
            )


            last_key = result.get(
                "LastEvaluatedKey"
            )

            if not last_key:

                break


            scan_kwargs[
                "ExclusiveStartKey"
            ] = last_key


        # =================================================
        # FILTER PARTICIPANT
        # =================================================

        if participant_id:

            registrations = [

                registration

                for registration in registrations

                if str(
                    registration.get(
                        "participantId",
                        ""
                    )
                ) == str(
                    participant_id
                )

            ]


        # =================================================
        # SUCCESS
        # =================================================

        return response(

            200,

            {

                "message":
                    "Registrations retrieved successfully",

                "registrations":
                    registrations,

                "count":
                    len(registrations)

            }

        )


    # =====================================================
    # ERROR
    # =====================================================

    except Exception as e:

        print(
            "Get registrations error:",
            str(e)
        )

        return response(

            500,

            {

                "message":
                    "Failed to retrieve registrations",

                "error":
                    str(e)

            }

        )