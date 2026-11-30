import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/utils/auth";
import { sql } from "@/utils/sql";
import { isAdminServer } from "@/utils/functions";

import { ActivitiesTable, RatingsTable, UserTable } from "@/utils/types";

export async function GET(req: NextRequest): Promise<NextResponse> {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
        return NextResponse.json(
            {
                "error": "Not Authenticated"
            },
            { status: 200 }
        );
    };

    const searchParams: any = req.nextUrl.searchParams;
    const activityId: number = Number(searchParams.get("activityId"));    

    if (!activityId || typeof activityId !== "number" || Number.isNaN(activityId) || activityId < 1) {
        return NextResponse.json(
            {
                "error": "Not a valid activity id"
            },
            { status: 400 }
        );
    };

    let ratings: RatingsTable[];

    try {
        ratings = await sql`SELECT * FROM ratings WHERE activity=${activityId};`;
    } catch (e) {
        console.error(e);

        return NextResponse.json(
            {
                "error": "Something went wrong getting ratings"
            }
        )
    };

    let userIds = [];

    for (let i = 0; i < ratings.length; i++) {
        userIds.push(ratings[i]["userid"]);
    };

    const users: any = {};

    try {
        for (let i = 0; i < userIds.length; i++) {
            const thisUser: UserTable[] = await sql`SELECT * FROM "user" WHERE id=${userIds[i]};`;

            users[userIds[i]] = thisUser[0]["name"];
        };
    } catch (e) {
        console.error(e);

        return NextResponse.json(
            {
                "error": "Something went wrong getting users"
            },
            { status: 500 }
        );
    };

    return NextResponse.json(
        {
            ratings: ratings,
            users: users
        },
        { status: 200 }
    );
};

export async function POST(req: NextRequest): Promise<NextResponse> {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
        return NextResponse.json(
            {
                "error": "Not authenticated"
            },
            { status: 403 }
        );
    };

    const userId: string = session["session"]["userId"];

    const body: any = await req.json();
    const activityId: number = body["activity"];
    const title: string = body["title"];
    const description: string = body["description"];
    const rating: number = body["rating"];

    if (!activityId || typeof activityId !== "number" || Number.isNaN(activityId) || activityId < 1) {
        return NextResponse.json(
            {
                "error": "Not a valid activity id"
            },
            { status: 400 }
        );
    };

    if (!title || typeof title !== "string" || title.trim().length === 0) {
        return NextResponse.json(
            {
                "error": "That is not a valid title"
            },
            { status: 400 }
        );
    };

    if (!description || typeof description !== "string" || description.trim().length === 0) {
        return NextResponse.json(
            {
                "error": "Not a valid description"
            },
            { status: 400 }
        );
    };

    if (!rating || typeof rating !== "number" || Number.isNaN(rating) || rating < 0 || rating > 5) {
        return NextResponse.json(
            {
                "error": "Not a valid rating"
            },
            { status: 400 }
        );
    };

    try {
        const activity: ActivitiesTable[] = await sql`SELECT * FROM activities WHERE id=${activityId};`;

        if (activity.length === 0) {
            return NextResponse.json(
                {
                    "error": "Activity not found"
                },
                { status: 404 }
            );
        };
    } catch (e) {
        console.error(e);

        return NextResponse.json(
            {
                "error": "Something went wrong getting activity info"
            },
            { status: 500 }
        );
    };

    try {
        await sql`INSERT INTO ratings (activity, title, description, rating, userid) VALUES (${activityId}, ${title}, ${description}, ${rating}, ${userId});`;
    } catch (e) {
        console.error(e);

        return NextResponse.json(
            {
                "error": "Something went wrong adding rating"
            },
            { status: 500 }
        );
    };

    return NextResponse.json(
        {},
        { status: 200 }
    );
};

export async function PUT(req: NextRequest): Promise<NextResponse> {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
        return NextResponse.json(
            {
                "error": "Not authenticated"
            },
            { status: 403 }
        )
    };

    const userId: string = session["session"]["userId"];

    const body: any = await req.json();
    const id: number = body["ratingId"];
    const title: string = body["title"];
    const description: string = body["description"];
    const rating: number = body["ratings"];

    if (!id || typeof id !== "number" || Number.isNaN(id) || id < 1) {
        return NextResponse.json(
            {
                "error": "Not a valid rating id"
            },
            { status: 400 }
        );
    };

    if (!title || typeof title !== "string" || title.trim().length === 0) {
        return NextResponse.json(
            {
                "error": "That is not a valid title"
            },
            { status: 400 }
        );
    };

    if (!description || typeof description !== "string" || description.trim().length === 0) {
        return NextResponse.json(
            {
                "error": "That is not a valid description"
            },
            { status: 400 }
        );
    };

    if (!rating || typeof rating !== "number" || Number.isNaN(rating) || rating < 0 || rating > 10) {
        return NextResponse.json(
            {
                "error": "That is not a valid rating"
            },
            { status: 400 }
        );
    };

    try {
        const rating: RatingsTable[] = await sql`SELECT* FROM ratings WHERE id=${id};`;

        if (rating.length === 0) {
            return NextResponse.json(
                {
                    "error": "Rating not found"
                },
                { status: 404 }
            );
        };

        if (rating[0]["userid"] !== userId) {
            return NextResponse.json(
                {
                    "error": "That is not your rating"
                },
                { status: 403 }
            );
        };
    } catch (e) {
        console.error(e);

        return NextResponse.json(
            {
                "error": "Something went wrong getting rating info"
            },
            { status: 500 }
        );
    };
    
    if (title && typeof title === "string" && title.trim().length > 0) {
        try {
            await sql`UPDATE ratings SET title=${title} WHERE userid=${userId} AND id=${id};`;
        } catch (e) {
            console.error(e);

            return NextResponse.json(
                {
                    "error": "Something went wrong changing title"
                },
                { status: 500 }
            );
        };
    };

    if (description && typeof description === "string" && description.trim().length > 0) {
        try {
            await sql`UPDATE ratings SET description=${description} WHERE userid=${userId} AND id=${id};`;
        } catch (e) {
            console.error(e);

            return NextResponse.json(
                {
                    "error": "Something went wrong changing the description"
                },
                { status: 500 }
            );
        };
    };

    if (rating && typeof rating === "number" && !Number.isNaN(rating) && rating >= 0 && rating <= 5) {
        try {
            await sql`UPDATE ratings SET rating=${rating} WHERE userid=${userId} AND id=${id};`;
        } catch (e) {
            console.error(e);

            return NextResponse.json(
                {
                    "error": "Something went wrong changing rating"
                }
            );
        };
    };

    return NextResponse.json(
        {},
        { status: 200 }
    );
};

export async function DELETE(req: NextRequest): Promise<NextResponse> {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
        return NextResponse.json(
            {
                "error": "Not authenticated"
            },
            { status: 403 }
        );
    };

    const userid = session["session"]["userId"];

    const body: any = await req.json();
    const ratingId: number = body["ratingId"];

    if (!ratingId || typeof ratingId !== "number" || Number.isNaN(ratingId) || ratingId < 1) {
        return NextResponse.json(
            {
                "error": "Not a valid rating id"
            },
            { status: 403 }
        );
    };

    try {
        const rating: RatingsTable[] = await sql`SELECT * FROM ratings WHERE id=${ratingId};`;

        if (rating.length === 0) {
            return NextResponse.json(
                {
                    "error": "Rating not fouund"
                },
                { status: 404 }
            )
        };

        if (rating[0]["userid"] !== userid && !isAdminServer(session)) {
            return NextResponse.json(
                {
                    "error": "Not your rating"
                },
                { status: 403 }
            );
        };
    } catch (e) {
        console.error(e);

        return NextResponse.json(
            {
                "error": "Something went wrong getting rating info"
            },
            { status: 500 }
        );
    };

    try {
        if (await isAdminServer(session)) {
            await sql`DELETE FROM ratings WHERE id=${ratingId};`;
        } else {
            await sql`DELETE FROM ratings WHERE id=${ratingId} AND userid=${userid};`;
        };
    } catch (e) {
        return NextResponse.json(
            {
                "error": "Something went wrong deleting rating"
            },
            { status: 500 }
        );
    };

    return NextResponse.json(
        {},
        { status: 200 }
    );
};