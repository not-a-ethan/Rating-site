import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/utils/auth";
import { isAdminServer } from "@/utils/functions";

export async function GET(req: NextRequest): Promise<NextResponse> {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
        return NextResponse.json(
            {
                "error": "Not Authenticated"
            },
            {
                status: 403
            }
        );
    };

    return NextResponse.json(
        {
            "admin": await isAdminServer(session)
        },
        { status: 200 }
    );
};

