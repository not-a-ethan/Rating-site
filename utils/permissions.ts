import { createAccessControl } from "better-auth/plugins/access";

const statement = { 
    ratings: ["all", "create", "edit", "delete"], 
} as const; 

export const ac = createAccessControl(statement); 

export const admin = ac.newRole({
    ratings: ["all"]
});