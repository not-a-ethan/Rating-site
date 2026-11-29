export async function isAdminServer(session: any): Promise<boolean> {
    const role: string|undefined|null = session["user"]["role"];

    if (role && role == "admin") {
        return true;
    };

    return false;
};