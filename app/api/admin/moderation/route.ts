import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/utils/auth";
import { isAdminServer } from "@/utils/functions";
import { sql } from "@/utils/sql";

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

    if (!(await isAdminServer(session))) {
        return NextResponse.json(
            {
                "error": "You are not an admin"
            },
            { status: 403 }
        );
    };

    const body = await req.json();
    const userId: string = body["userId"];
    const action: string = body["action"];

    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
        return NextResponse.json(
            {
                "error": "That is not a valid user id"
            },
            { status: 400 }
        );
    };

    if (!action || typeof action !== "string" || action.trim().length === 0) {
        return NextResponse.json(
            {
                "error": "That is not a valid action string"
            },
            { status: 400 }
        );
    };

    if (action === "unban") {
        try {
            await auth.api.unbanUser({
                body: {
                    userId: userId
                },
                headers: await headers()
            });
        } catch (e) {
            return NextResponse.json(
                {
                    "error": "Something went wrong unbanning user"
                },
                { status: 500 }
            );
        };

        return NextResponse.json(
            {},
            { status: 200 }
        );
    } else if (action === "ban") {
        const banLength: number|undefined = body["banLength"];
        const permBan: boolean = body["permBan"];
        const reason: string = body["reason"];

        if (typeof permBan !== "boolean") {
            return NextResponse.json(
                {
                    "error": "You need to specify if the ban is a perm ban or not"
                },
                { status: 400 }
            );
        };

        if (!permBan && (!banLength || typeof banLength !== "number" || banLength < 1)) {
            return NextResponse.json(
                {
                    "error": "That is not a valid ban length"
                },
                { status: 400 }
            );
        };

        if (!reason || typeof reason !== "string" || reason.trim().length === 0) {
            return NextResponse.json(
                {
                    "error": "That is not a valid ban rason"
                },
                { status: 400 }
            );
        };

        try {
            if (permBan) {
                await auth.api.banUser({
                    body: {
                        userId: userId,
                        banReason: reason
                    },
                    headers: await headers()
                });
            } else {
                await auth.api.banUser({
                    body: {
                        userId: userId,
                        banReason: reason,
                        banExpiresIn: banLength
                    },
                    headers: await headers()
                });
            };
        } catch (e) {
            console.error(e);

            return NextResponse.json(
                {
                    "error": "Something went wrong banning the user"
                },
                { status: 500 }
            );
        };

        return NextResponse.json(
            {},
            { status: 200 }
        )
    } else {
        return NextResponse.json(
            {
                "error": "You did not give an action that is a thing"
            },
            { status: 400 }
        );
    };
};

export async function DELETE(req: NextRequest): Promise<NextResponse> {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
        return NextResponse.json(
            {
                "error": "Not authenticated"
            },
            { status: 403}
        );
    };

    if (!(await isAdminServer(session))) {
        return NextResponse.json(
            {
                "error": "You are not an admin"
            },
            { status: 403 }
        );
    };

    const body = await req.json();
    const userId: string = body["userId"];

    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
        return NextResponse.json(
            {
                "error": "That is not a valid user id"
            },
            { status: 400 }
        );
    };

    try {
        await sql`DELETE FROM ratings WHERE userid=${userId};`;
    } catch (e) {
        console.error(e);

        return NextResponse.json(
            {
                "error": "Something went wrong deleting the users ratings"
            },
            { status: 500 }
        );
    };

    try {
        await sql`DELETE FROM activities WHERE userid=${userId};`;
    } catch (e) {
        console.error(e);

        return NextResponse.json(
            {
                "error": "Something went wrong deleting the users activities"
            },
            { status: 500 }
        );
    };

    try {
        await auth.api.removeUser({
            body: {
                userId: userId
            },
            headers: await headers()
        })
    } catch (e) {
        console.error(e);

        return NextResponse.json(
            {
                "error": "Something went wrong deleting the user"
            },
            { status: 500 }
        );
    };

    return NextResponse.json(
        {},
        { status: 200 }
    );
};