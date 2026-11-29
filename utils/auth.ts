import { Pool } from "pg";

import { betterAuth } from "better-auth";
import { admin, username } from "better-auth/plugins";

export const auth = betterAuth({
     database: new Pool({
        connectionString: process.env.POSTGRES_URL,
        max: 20,
        idleTimeoutMillis: 30000,
        maxLifetimeSeconds: 60
    }),
    emailAndPassword: {
        enabled: true
    },
    plugins: [
        username(),
        admin()
    ],
    user: {
        changeEmail: {
            enabled: true,
            updateEmailWithoutVerification: true
        },
        deleteUser: {
            enabled: true
        }
    }
});