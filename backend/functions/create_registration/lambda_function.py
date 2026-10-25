import json
import boto3
from datetime import datetime, timezone
from botocore.exceptions import ClientError
import uuid


# =====================================================
# DYNAMODB
# =====================================================

dynamodb = boto3.resource("dynamodb")


registrations_table = dynamodb.Table(
    "EventManagement_Registrations"
)


events_table = dynamodb.Table(
    "EventManagement_Events"
)


notifications_table = dynamodb.Table(
    "EventManagement_Notifications"
)


# =====================================================
# LAMBDA HANDLER
# =====================================================

def lambda_handler(event, context):

    try:

        # =================================================
        # GET REQUEST BODY
        # =================================================

        body = event.get("body", {})

        if isinstance(body, str):

            try:

                body = json.loads(body)

            except json.JSONDecodeError:

                return response(
                    400,
                    "Invalid JSON request body."
                )


        if not isinstance(body, dict):

            return response(
                400,
                "Invalid request body."
            )


        # =================================================
        # GET REGISTRATION DETAILS
        # =================================================

        registration_id = body.get(
            "registrationId"
        )

        participant_id = body.get(
            "participantId"
        )

        event_id = body.get(
            "eventId"
        )

        participant_name = body.get(
            "participantName"
        )

        email = body.get(
            "email"
        )

        event_name = body.get(
            "eventName"
        )

        phone = body.get(
            "phone"
        )

        college = body.get(
            "college"
        )

        department = body.get(
            "department"
        )

        college_id = body.get(
            "collegeId"
        )


        # =================================================
        # CLEAN STRING VALUES
        # =================================================

        if isinstance(registration_id, str):
            registration_id = registration_id.strip()

        if isinstance(participant_id, str):
            participant_id = participant_id.strip()

        if isinstance(event_id, str):
            event_id = event_id.strip()

        if isinstance(participant_name, str):
            participant_name = participant_name.strip()

        if isinstance(email, str):
            email = email.strip()

        if isinstance(event_name, str):
            event_name = event_name.strip()

        if isinstance(phone, str):
            phone = phone.strip()

        if isinstance(college, str):
            college = college.strip()

        if isinstance(department, str):
            department = department.strip()

        if isinstance(college_id, str):
            college_id = college_id.strip()


        # =================================================
        # VALIDATE REQUIRED FIELDS
        # =================================================

        if not registration_id:

            return response(
                400,
                "registrationId is required."
            )


        if not participant_id:

            return response(
                400,
                "participantId is required."
            )


        if not event_id:

            return response(
                400,
                "eventId is required."
            )


        if not participant_name:

            return response(
                400,
                "Participant name is required."
            )


        if not email:

            return response(
                400,
                "Participant email is required."
            )


        if not phone:

            return response(
                400,
                "Phone number is required."
            )


        if not college:

            return response(
                400,
                "College name is required."
            )


        if not department:

            return response(
                400,
                "Department is required."
            )


        if not college_id:

            return response(
                400,
                "College ID is required."
            )


        # =================================================
        # GET EVENT
        # =================================================

        event_response = events_table.get_item(

            Key={
                "eventId": event_id
            }

        )


        event_item = event_response.get(
            "Item"
        )


        # =================================================
        # EVENT NOT FOUND
        # =================================================

        if not event_item:

            return response(
                404,
                "Event not found."
            )


        # =================================================
        # GET EVENT INFORMATION
        # =================================================

        actual_event_name = (

            event_item.get(
                "eventName"
            )

            or event_name

            or "Event"

        )


        status = str(

            event_item.get(
                "status",
                "open"
            )

        ).strip().lower()


        # =================================================
        # GET AVAILABLE SEATS
        # =================================================

        try:

            available_seats = int(

                event_item.get(
                    "availableSeats",
                    0
                )

            )

        except (
            ValueError,
            TypeError
        ):

            available_seats = 0


        # =================================================
        # CHECK EVENT STATUS
        # =================================================

        if status not in [
            "open",
            "active"
        ]:

            return response(
                400,
                "Registration is closed for this event."
            )


        # =================================================
        # CHECK AVAILABLE SEATS
        # =================================================

        if available_seats <= 0:

            return response(
                400,
                "No seats are available for this event."
            )


        # =================================================
        # CHECK DUPLICATE REGISTRATION
        # =================================================

        try:

            scan_kwargs = {

                "FilterExpression": (

                    "participantId = :participantId "

                    "AND eventId = :eventId"

                ),

                "ExpressionAttributeValues": {

                    ":participantId":
                        participant_id,

                    ":eventId":
                        event_id

                }

            }


            existing_items = []


            while True:

                existing_response = (
                    registrations_table.scan(
                        **scan_kwargs
                    )
                )


                existing_items.extend(

                    existing_response.get(
                        "Items",
                        []
                    )

                )


                if not existing_response.get(
                    "LastEvaluatedKey"
                ):

                    break


                scan_kwargs[
                    "ExclusiveStartKey"
                ] = existing_response[
                    "LastEvaluatedKey"
                ]


        except ClientError as error:

            print(
                "Duplicate check error:",
                str(error)
            )


            return response(
                500,
                "Unable to check existing registration."
            )


        # =================================================
        # DUPLICATE FOUND
        # =================================================

        if existing_items:

            return response(
                409,
                "You are already registered for this event."
            )


        # =================================================
        # CURRENT DATE/TIME
        # =================================================

        registration_date = datetime.now(
            timezone.utc
        ).isoformat()


        # =================================================
        # REGISTRATION ITEM
        # =================================================

        registration_item = {

            "registrationId":
                registration_id,

            "participantId":
                participant_id,

            "eventId":
                event_id,

            "participantName":
                participant_name,

            "email":
                email,

            "phone":
                phone,

            "college":
                college,

            "department":
                department,

            "collegeId":
                college_id,

            "eventName":
                actual_event_name,

            "registrationDate":
                registration_date,

            "status":
                "confirmed"

        }


        # =================================================
        # RESERVE EVENT SEAT
        # =================================================

        try:

            events_table.update_item(

                Key={
                    "eventId":
                        event_id
                },

                UpdateExpression=(

                    "SET availableSeats = "
                    "availableSeats - :one"

                ),

                ConditionExpression=(

                    "availableSeats > :zero"

                ),

                ExpressionAttributeValues={

                    ":one":
                        1,

                    ":zero":
                        0

                },

                ReturnValues="UPDATED_NEW"

            )


        except ClientError as error:

            error_code = (

                error.response[
                    "Error"
                ].get(
                    "Code"
                )

            )


            if (

                error_code ==
                "ConditionalCheckFailedException"

            ):

                return response(
                    400,
                    "No seats are available for this event."
                )


            print(
                "Seat update error:",
                str(error)
            )


            return response(
                500,
                "Unable to reserve an event seat."
            )


        # =================================================
        # SAVE REGISTRATION
        # =================================================

        try:

            registrations_table.put_item(

                Item=registration_item,

                ConditionExpression=(

                    "attribute_not_exists("
                    "registrationId"
                    ")"

                )

            )


        except ClientError as error:

            error_code = (

                error.response[
                    "Error"
                ].get(
                    "Code"
                )

            )


            # =================================================
            # REGISTRATION ID ALREADY EXISTS
            # =================================================

            if (

                error_code ==
                "ConditionalCheckFailedException"

            ):

                try:

                    events_table.update_item(

                        Key={
                            "eventId":
                                event_id
                        },

                        UpdateExpression=(

                            "SET availableSeats = "
                            "availableSeats + :one"

                        ),

                        ExpressionAttributeValues={

                            ":one":
                                1

                        }

                    )

                except Exception as restore_error:

                    print(
                        "Seat restoration error:",
                        str(restore_error)
                    )


                return response(
                    409,
                    "Registration already exists."
                )


            # =================================================
            # OTHER DATABASE ERROR
            # =================================================

            print(
                "Registration save error:",
                str(error)
            )


            # =================================================
            # RESTORE SEAT
            # =================================================

            try:

                events_table.update_item(

                    Key={
                        "eventId":
                            event_id
                    },

                    UpdateExpression=(

                        "SET availableSeats = "
                        "availableSeats + :one"

                    ),

                    ExpressionAttributeValues={

                        ":one":
                            1

                    }

                )

            except Exception as restore_error:

                print(
                    "Seat restoration error:",
                    str(restore_error)
                )


            return response(
                500,
                "Failed to save registration."
            )


        # =================================================
        # AUTOMATIC NOTIFICATIONS
        # =================================================

        try:

            notification_time = (
                datetime.now(
                    timezone.utc
                ).isoformat()
            )


            # =================================================
            # PARTICIPANT NOTIFICATION
            # =================================================

            participant_notification = {

                "notificationId":
                    "NOTIF-" + str(
                        uuid.uuid4()
                    ),

                "recipientType":
                    "participant",

                "recipientId":
                    participant_id,

                "participantId":
                    participant_id,

                "eventId":
                    event_id,

                "eventName":
                    actual_event_name,

                "title":
                    "Registration Confirmed",

                "message":
                    (
                        f"Your registration for "
                        f"{actual_event_name} has been "
                        f"confirmed successfully."
                    ),

                "type":
                    "registration",

                "status":
                    "unread",

                "priority":
                    "high",

                "isHighlighted":
                    True,

                "createdAt":
                    notification_time

            }


            notifications_table.put_item(

                Item=
                    participant_notification

            )


            # =================================================
            # ADMIN NOTIFICATION
            # =================================================

            admin_notification = {

                "notificationId":
                    "NOTIF-" + str(
                        uuid.uuid4()
                    ),

                "recipientType":
                    "admin",

                "recipientId":
                    "admin",

                "participantId":
                    participant_id,

                "eventId":
                    event_id,

                "eventName":
                    actual_event_name,

                "participantName":
                    participant_name,

                "email":
                    email,

                "title":
                    "New Registration",

                "message":
                    (
                        f"{participant_name} has registered "
                        f"for {actual_event_name}."
                    ),

                "type":
                    "registration",

                "status":
                    "unread",

                "priority":
                    "high",

                "isHighlighted":
                    True,

                "createdAt":
                    notification_time

            }


            notifications_table.put_item(

                Item=
                    admin_notification

            )


            print(
                "Automatic notifications created successfully."
            )


        except Exception as notification_error:

            # =================================================
            # IMPORTANT
            # REGISTRATION SHOULD NOT FAIL IF
            # NOTIFICATION CREATION FAILS
            # =================================================

            print(
                "Notification creation error:",
                str(notification_error)
            )


        # =================================================
        # SUCCESS
        # =================================================

        return {

            "statusCode":
                201,

            "headers": {

                "Content-Type":
                    "application/json",

                "Access-Control-Allow-Origin":
                    "*",

                "Access-Control-Allow-Headers":
                    "Content-Type,Authorization",

                "Access-Control-Allow-Methods":
                    "OPTIONS,POST"

            },

            "body": json.dumps({

                "message":
                    "Registration created successfully.",

                "registration":
                    registration_item,

                "eventId":
                    event_id,

                "eventName":
                    actual_event_name,

                "availableSeats":
                    max(
                        0,
                        available_seats - 1
                    )

            })

        }


    # =====================================================
    # ERROR HANDLING
    # =====================================================

    except Exception as error:

        print(
            "Registration error:",
            str(error)
        )


        return response(
            500,
            "Failed to create registration.",
            str(error)
        )


# =====================================================
# RESPONSE HELPER
# =====================================================

def response(
    status_code,
    message,
    error=None
):

    body = {

        "message":
            message

    }


    if error:

        body["error"] = str(
            error
        )


    return {

        "statusCode":
            status_code,

        "headers": {

            "Content-Type":
                "application/json",

            "Access-Control-Allow-Origin":
                "*",

            "Access-Control-Allow-Headers":
                "Content-Type,Authorization",

            "Access-Control-Allow-Methods":
                "OPTIONS,POST"

        },

        "body":
            json.dumps(
                body
            )

    }