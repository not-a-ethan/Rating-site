import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/utils/auth";
import { isAdminServer } from "@/utils/functions";

export async function PUT(req: NextRequest): Promise<NextResponse> {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
        return NextResponse.json(
            {
                "error": "Not authenticated"
            },
            { status: 403 }
        );
    };

    if (!isAdminServer(session)) {
        return NextResponse.json(
            {
                "error": "You are not an admin"
            },
            { status: 403 }
        );
    };

    const body = await req.json();
    const email = body["email"];

    if (!email || typeof email !== "string" || email.trim().length === 0) {
        return NextResponse.json(
            {
                "error": "That is not a valid email"
            },
            { status: 400 }
        );
    };

    let users: any;

    try {
        users = await auth.api.listUsers({
            query: {
                filterValue: email.trim()
            },
            headers: await headers()
        });
    } catch (e) {
        console.error(e);

        return NextResponse.json(
            {
                "error": "Something went wrong getting user info"
            },
            { status: 500 }
        );
    };

    if (users.users.length !== 1) {
        return NextResponse.json(
            {
                "error": "That email is somehow not only one user"
            },
            { status: 400 }
        );
    };

    try {
        await auth.api.setRole({
            body: {
                userId: users.users[0]["id"],
                role: "admin"
            },
            headers: await headers()
        });
    } catch (e) {
        console.error(e);

        return NextResponse.json(
            {
                "error": "Something went wrong promoting to admin"
            },
            { status: 500 }
        );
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

    if (await isAdminServer(session)) {
        return NextResponse.json(
            {
                "error": "You are not an admin"
            },
            { status: 403 }
        );
    };

    const body = await req.json();
    const email = body["email"];

    if (!email || typeof email !== "string" || email.trim().length === 0) {
        return NextResponse.json(
            {
                "error": "That is not a valid value for the email"
            },
            { status: 400 }
        );
    };

    let users: any;

    try {
        users = await auth.api.listUsers({
            query: {
                filterValue: email.trim()
            },
            headers: await headers()
        });
    } catch (e) {
        console.error(e);

        return NextResponse.json(
            {
                "error": "Something went wrong getting user data"
            },
            { status: 500 }
        );
    };

    if (users.users.length !== 1) {
        return NextResponse.json(
            {
                "error": "That email does not belong to exactly one user"
            },
            { status: 400 }
        );
    };

    try {
        await auth.api.setRole({
            body: {
                userId: users.users[0]["id"],
                role: "user"
            },
            headers: await headers()
        })
    } catch (e) {
        console.error(e);

        return NextResponse.json(
            {
                "error": "Something went wrong removing admin"
            },
            { status: 500 }
        );
    };

    return NextResponse.json(
        {},
        { status: 200 }
    );
};