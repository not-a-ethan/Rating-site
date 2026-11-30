import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/utils/auth";

import { sql } from "@/utils/sql";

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

    const body = await req.json();
    const oldPassword = body["oldPassword"];
    const newPassword = body["newPassword"];

    if (!oldPassword || typeof oldPassword !== "string" || oldPassword.trim().length === 0) {
        return NextResponse.json(
            {
                "error": "That is not a valid old password"
            },
            { status: 400 }
        );
    };

    if (!newPassword || typeof newPassword !== "string" || newPassword.trim().length === 0) {
        return NextResponse.json(
            {
                "error": "That is not a valid new password"
            },
            { status: 400 }
        );
    };

    try {
        await auth.api.changePassword({
            body: {
                "currentPassword": oldPassword,
                "newPassword": newPassword,
                "revokeOtherSessions": true
            },
            headers: await headers()
        });
    } catch (e) {
        console.error(e);

        return NextResponse.json(
            {
                "error": "Something went wrong changing your password"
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

    const userId: string = session["session"]["userId"];

    try {
        await sql`DELETE FROM activities WHERE userid=${userId};`;
    } catch (e) {
        console.error(e);

        return NextResponse.json(
            {
                "error": "Somethign went wrong deleting the acitivites you created"
            },
            { status: 500 }
        );
    };

    try {
        await sql`DELETE FROM ratings WHERE userid=${userId};`;
    } catch (e) {
        console.error(e);

        return NextResponse.json(
            {
                "error": "Something went wrong deleting your ratings"
            },
            { status: 500 }
        );
    };

    return NextResponse.json(
        {},
        { status: 200 }
    );
};