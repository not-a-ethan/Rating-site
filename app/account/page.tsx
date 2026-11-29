"use client";

import { redirect } from "next/navigation";

import { Button, Form, Input, Label, Modal, toast } from "@heroui/react";

import { authClient } from "@/lib/auth-client";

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
        const email = formData.get("")?.toString();

        if (!email || email.trim().length === 0) {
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

        /*
        changing email is done on the client

        fetch("../api/account", {
            method: "PUT",
            body: JSON.stringify({
                email: email
            })
        })
        .then(res => {
            if (!res.ok) {
                throw new Error("Response was not ok");
            };
        })
        .catch(e => {
            console.error(e);

            toast("Something went wrong changing email", {
                actionProps: {
                    variant: "danger"
                }
            });
        });
        */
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
        <div>
            <h1>Account Settings</h1>

            <Modal>
                <Button>Change Email</Button>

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
                <Button variant="danger">DELETE ACCOUNT</Button>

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