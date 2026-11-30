# API docs

So I do not hate this project as much as I otherwise would if I ever need to make more API calls

## Account

Methods: `PUT`, `DELETE`

Endpoint: `/api/account`

### PUT

Auth required? YES

Edits the current users password

Body:
```json
{
    "oldPassword": "string",
    "newPassword": "string"
}
```

### DELETE

Auth required? YES

Deletes the current user

## Account

Methods: `GET`, `POST`, `PUT`, `DELETE`

Endpoint: `/api/activities`

### GET

Auth required? YES

Gets a list of activities if no query param. Gets info about activity if specific query param is given

Query Params
- `id`: number (optional)

### POST

Auth required YES

Creates a new activity

Body
```json
{
    "name": "string",
    "description": "string"
}
```

### PUT

Auth required? YES

Edits an activity. What gets edited is determined by what is provided. Only thing in body that is required is `id`

Body:
```json
{
    "id": "number",
    "name": "string",
    "description": "string"
}
```

### DELETE

Auth required? YES

Deletes the specified activity

Body:
```json
{
    "id": "number"
}
```

## Admin

Methods: `GET`

Endpoint: `/api/admin`

### GET

Auth required? YES

Returns if the current user is an admin or not

## Admin Users

Methods: `PUT`, `DELETE`

Endpoint: `/api/users`

## PUT

Auth required? YES

Promotes the specified user to admin

Body:
```json
{
    "email": "string"
}
```

## DELETE

Auth required? YES

Demotes the specifies user from admin (I think, never tested it)

Body:
```json
{
    "email": "string"
}
```

## Ratings

Methods: `GET`, `POST`, `PUT`, `DELETE`

Endpoint: `/api/ratings`

### GET

Auth required? YES

Gets the ratings for the specified activity

Query Params:
- `id`: `number` (activity id)

### POST

Auth required? YES

Creates a new ratings

Body:
```json
{
    "activity": "number",
    "title": "string",
    "description": "string",
    "rating": "number"
}
```

### PUT

Auth required? YES

Edits the specified rating

Body:
```json
{
    "ratingId": "number",
    "title": "string",
    "description": "string",
    "rating": "number"
}
```

### DELETE

Auth required? YES

Deletes the specified rating

Body:
```json
{
    "ratingId": "number"
}
```