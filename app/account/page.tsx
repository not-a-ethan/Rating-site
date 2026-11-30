"use client";

import { redirect } from "next/navigation";

import { Button, Form, Input, Label, Modal, toast } from "@heroui/react";

import { authClient } from "@/lib/auth-client";

import styles from "./page.module.css";

export default function Page() {
    const {
        data: session,
        isPending,
        error,
        refetch
    } = authClient.useSession();

    if (!session && !isPending) {
        redirect("/signin");
    };

    function changeEmail(e: React.SyntheticEvent<HTMLFormElement>): void {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const email = formData.get("newEmail")?.toString();

        if (!email || typeof email !== "string" || email.trim().length === 0) {
            toast("That is not a valid email", {
                actionProps: {
                    variant: "danger"
                }
            });

            return;
        };

        try {
            authClient.changeEmail({
                "newEmail": email,
                "callbackURL": "/account"
            })
        } catch (e) {
            console.error(e);

            toast("Something went wrong changing email", {
                actionProps: {
                    variant: "danger"
                }
            });
        };
    };

    function changePassword(e: React.SyntheticEvent<HTMLFormElement>): void {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const oldPassword: string|undefined = formData.get("oldPassword")?.toString();
        const newPassword: string|undefined = formData.get("newPassword")?.toString();

        if (!oldPassword || typeof oldPassword !== 'string' || oldPassword.trim().length === 0) {
            toast("That is not a valid old password", {
                actionProps: {
                    variant: "danger"
                }
            });
        };

        if (!newPassword || typeof newPassword !== "string" || newPassword.trim().length === 0) {
            toast("That is not a valid new password", {
                actionProps: {
                    variant: "danger"
                }
            });
        };

        fetch("../api/account", {
            method: "PUT",
            body: JSON.stringify({
                oldPassword: oldPassword,
                newPassword: newPassword
            })
        })
        .then(res => {
            if (!res.ok) {
                throw new Error("Response was not ok");
            };

            redirect("/signin");
        })
        .catch(e => {
            console.error(e);

            toast("Something went wrong changing password", {
                actionProps: {
                    variant: "danger"
                }
            });
        });
    };

    function deleteAccount(): void {
        fetch("../api/account", {
            method: "DELETE"
        })
        .then(res => {
            if (!res.ok) {
                throw new Error("Response was not ok")
            };
        })
        .catch(e => {
            console.error(e);

            toast("Something went wrong deleting your data", {
                actionProps: {
                    variant: "danger"
                }
            });
        });

        try {
            authClient.deleteUser();
        } catch (e) {
            console.error(e);

            toast("Something went wrong deleting account", {
                actionProps: {
                    variant: "danger"
                }
            });
        };
    };

    return (
        <div className={`${styles.page}`}>
            <h1>Account Settings</h1>

            <h2>Change Stuff </h2>

            <Modal>
                <Button className={`${styles.openModalButton}`}>Change Email</Button>

                <Modal.Backdrop>
                    <Modal.Container>
                        <Modal.Dialog>
                            <Modal.CloseTrigger />

                            <Modal.Header>
                                <Modal.Heading>Change Email</Modal.Heading>
                            </Modal.Header>

                            <Modal.Body>
                                <Form onSubmit={changeEmail}>
                                    <Label htmlFor="newEmail">New Email:</Label>
                                    <Input type="email" id="newEmail" name="newEmail" required />

                                    <Button type="submit">Change Email</Button>
                                </Form>
                            </Modal.Body>
                        </Modal.Dialog>
                    </Modal.Container>
                </Modal.Backdrop>
            </Modal>

            <Modal>
                <Button className={`${styles.openModalButton}`}>Change Password</Button>

                <Modal.Backdrop>
                    <Modal.Container>
                        <Modal.Dialog>
                            <Modal.CloseTrigger />

                            <Modal.Header>
                                <Modal.Heading>Change Passoword</Modal.Heading>
                            </Modal.Header>

                            <Modal.Body>
                                <Form onSubmit={changePassword}>
                                    <Label htmlFor="oldPassword">Current Password</Label>
                                    <Input type="password" name="oldPassword" id="oldPassword" required />

                                    <Label htmlFor="newPassword">New Password</Label>
                                    <Input type="password" name="newPassword" id="newPassword" required />

                                    <Button type="submit">Change Password</Button>
                                </Form>
                            </Modal.Body>
                        </Modal.Dialog>
                    </Modal.Container>
                </Modal.Backdrop>
            </Modal>

            <h2>Danger Zone</h2>

            <Modal>
                <Button variant="danger" className={`${styles.openModalButton}`}>DELETE ACCOUNT</Button>

                <Modal.Backdrop>
                    <Modal.Container>
                        <Modal.Dialog>
                            <Modal.CloseTrigger />

                            <Modal.Header>
                                <Modal.Heading>DELETE ACCOUNT</Modal.Heading>

                                <Modal.Body>
                                    Are you absolutly sure you want to delete your account? This CAN NOT be undone.

                                    <Button variant="danger" onClick={deleteAccount}>Delete Account</Button>
                                </Modal.Body>
                            </Modal.Header>
                        </Modal.Dialog>
                    </Modal.Container>
                </Modal.Backdrop>
            </Modal>
        </div>
    );
};