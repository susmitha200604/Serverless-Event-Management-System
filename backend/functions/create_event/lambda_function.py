import json
import boto3
from datetime import datetime, timezone

# =====================================================
# DYNAMODB
# =====================================================

dynamodb = boto3.resource("dynamodb")

table = dynamodb.Table("EventManagement_Events")


# =====================================================
# LAMBDA HANDLER
# =====================================================

def lambda_handler(event, context):

    try:

        # =================================================
        # GET REQUEST BODY
        # =================================================

        body = event.get("body", {})

        # API Gateway sends body as JSON string
        if isinstance(body, str):
            body = json.loads(body)


        # =================================================
        # GET EVENT DETAILS
        # =================================================

        event_id = body.get("eventId")
        event_name = body.get("eventName")
        description = body.get("description")
        category = body.get("category")

        date = body.get("date")

        start_date = body.get("startDate")
        end_date = body.get("endDate")

        start_time = body.get("startTime")
        end_time = body.get("endTime")

        # Backward compatibility
        time = body.get("time")

        venue = body.get("venue")
        organizer = body.get("organizer")

        registration_deadline = body.get(
            "registrationDeadline"
        )

        capacity = body.get("capacity")

        registration_status = body.get(
            "registrationStatus",
            body.get("status", "open")
        )

        status = body.get(
            "status",
            registration_status
        )


        # =================================================
        # REQUIRED VALIDATION
        # =================================================

        required_fields = {

            "eventId": event_id,
            "eventName": event_name,
            "description": description,
            "category": category,
            "startDate": start_date,
            "endDate": end_date,
            "startTime": start_time,
            "endTime": end_time,
            "venue": venue,
            "organizer": organizer,
            "registrationDeadline": registration_deadline,
            "capacity": capacity

        }


        missing_fields = [

            field

            for field, value
            in required_fields.items()

            if value is None or str(value).strip() == ""

        ]


        if missing_fields:

            return {

                "statusCode": 400,

                "headers": {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": "*"
                },

                "body": json.dumps({

                    "message":
                        "Required event fields are missing.",

                    "missingFields":
                        missing_fields

                })

            }


        # =================================================
        # CONVERT CAPACITY
        # =================================================

        try:

            capacity = int(capacity)

        except (TypeError, ValueError):

            return {

                "statusCode": 400,

                "headers": {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": "*"
                },

                "body": json.dumps({

                    "message":
                        "Capacity must be a valid number."

                })

            }


        if capacity <= 0:

            return {

                "statusCode": 400,

                "headers": {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": "*"
                },

                "body": json.dumps({

                    "message":
                        "Capacity must be greater than zero."

                })

            }


        # =================================================
        # CURRENT TIMESTAMP
        # =================================================

        current_time = (
            datetime.now(timezone.utc)
            .isoformat()
        )


        # =================================================
        # EVENT ITEM
        # =================================================

        item = {

            # ---------------------------------------------
            # BASIC INFORMATION
            # ---------------------------------------------

            "eventId":
                event_id,

            "eventName":
                event_name,

            "description":
                description,

            "category":
                category,


            # ---------------------------------------------
            # DATE INFORMATION
            # ---------------------------------------------

            "date":
                date or start_date,

            "startDate":
                start_date,

            "endDate":
                end_date,


            # ---------------------------------------------
            # TIME INFORMATION
            # ---------------------------------------------

            "startTime":
                start_time,

            "endTime":
                end_time,

            # Backward compatibility
            "time":
                time or start_time,


            # ---------------------------------------------
            # LOCATION / ORGANIZER
            # ---------------------------------------------

            "venue":
                venue,

            "organizer":
                organizer,


            # ---------------------------------------------
            # REGISTRATION
            # ---------------------------------------------

            "registrationDeadline":
                registration_deadline,

            "capacity":
                capacity,

            "availableSeats":
                capacity,

            "registrationStatus":
                registration_status,

            "status":
                status,


            # ---------------------------------------------
            # TIMESTAMPS
            # ---------------------------------------------

            "createdAt":
                current_time,

            "updatedAt":
                current_time

        }


        # =================================================
        # SAVE TO DYNAMODB
        # =================================================

        table.put_item(
            Item=item
        )


        # =================================================
        # SUCCESS RESPONSE
        # =================================================

        return {

            "statusCode": 201,

            "headers": {

                "Content-Type":
                    "application/json",

                "Access-Control-Allow-Origin":
                    "*"

            },

            "body": json.dumps({

                "message":
                    "Event created successfully",

                "event":
                    item

            })

        }


    # =====================================================
    # ERROR
    # =====================================================

    except Exception as e:

        print(
            "Create Event Error:",
            str(e)
        )

        return {

            "statusCode": 500,

            "headers": {

                "Content-Type":
                    "application/json",

                "Access-Control-Allow-Origin":
                    "*"

            },

            "body": json.dumps({

                "message":
                    "Failed to create event",

                "error":
                    str(e)

            })

        }