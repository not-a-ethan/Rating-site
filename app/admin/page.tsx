"use client";

import { redirect } from "next/navigation";

import { Button, Form, Label, Modal, Input, toast } from "@heroui/react";

import { authClient } from "@/lib/auth-client";
import React from "react";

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

    // Check for admin too not only logged in

    function createActivity(e: React.SyntheticEvent<HTMLFormElement>): void {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const name: string|undefined = formData.get("name")?.toString();
        const description: string|undefined = formData.get("description")?.toString();

        if (!name || name.trim().length == 0) {
            toast("That is not a valid name", {
                actionProps: {
                    variant: "danger"
                }
            });

            return;
        };

        if (!description || description.trim().length === 0) {
            toast("That is not a valid description", {
                actionProps: {
                    variant: "danger"
                }
            });

            return;
        };

        fetch("../api/activities", {
            method: "POST",
            body: JSON.stringify({
                name: name,
                description: description
            })
        })
        .then(res => {
            if (!res.ok) {
                throw new Error("Response was not ok");
            };
        })
        .catch(e => {
            console.error(e);

            toast("Something went wrong creating activity", {
                actionProps: {
                    variant: "danger"
                }
            });
        });
    };

    function getActivity(e: React.SyntheticEvent<HTMLFormElement>): void {
        e.preventDefault();
        
        const formData = new FormData(e.currentTarget);
        const id: number = Number(formData.get("id")?.toString());

        if (Number.isNaN(id)) {
            toast("That is not a valid id", {
                actionProps: {
                    variant: "danger"
                }
            });

            return;
        };

        fetch(`../activities?id=${id}`, {
            method: "GET"
        })
        .then(res => {
            if (!res.ok) {
                throw new Error("Response was not ok");
            };

            return res.json();
        })
        .then(json => {
            const name = json["name"];
            const description = json["description"];

            const editId = document.getElementById("editId");
            const editName = document.getElementById("editName");
            const editDescription = document.getElementById("editDescription");

            if (editId) {
                (editId as HTMLInputElement).value = id.toString();
            };

            if (editName) {
                (editName as HTMLInputElement).value = name;
            };

            if (editDescription) {
                (editDescription as HTMLInputElement).value = description;
            };
        })
        .catch(e => {
            console.error(e);

            toast("Something went wrong getting activity data", {
                actionProps: {
                    variant: "danger"
                }
            });

            return;
        });
    };

    function editActivity(e: React.SyntheticEvent<HTMLFormElement>): void {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const id: number = Number(formData.get("id")?.toString());
        const name: string|undefined = formData.get("editName")?.toString();
        const description: string|undefined = formData.get("editDescription")?.toString();

        if (Number.isNaN(id)) {
            toast("That is not a valid id", {
                actionProps: {
                    variant: "danger"
                }
            });

            return;
        };

        if (!name || name.trim().length === 0) {
            toast("That is not a valid name", {
                actionProps: {
                    variant: "danger"
                }
            });

            return;
        };

        if (!description || description.trim().length === 0) {
            toast("That is not a valid description", {
                actionProps: {
                    variant: "danger"
                }
            });

            return;
        };

        fetch("../api/activities", {
            method: "PUT",
            body: JSON.stringify({
                id: id,
                name: name,
                description: description
            })
        })
        .then(res => {
            if (!res.ok) {
                throw new Error("Response was not ok");
            };
        })
        .catch(e => {
            console.error(e);

            toast("Something went wrong editing activity", {
                actionProps: {
                    variant: "danger"
                }
            });
        });
    };

    function deleteActivity(e: React.SyntheticEvent<HTMLFormElement>): void {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const id: number = Number(formData.get("deleteid"));

        fetch("../api/activities", {
            method: "DELETE",
            body: JSON.stringify({
                id: id
            })
        })
        .then(res => {
            if (!res.ok) {
                throw new Error("Response was not ok");
            };
        })
        .catch(e => {
            console.error(e);

            toast("Something went wrong deleting activity", {
                actionProps: {
                    variant: "danger"
                }
            });
        });
    };

    return (
        <div>
            <h1>Admin</h1>

            <h2>Activties</h2>

            <Modal>
                <Button>Create Activity</Button>

                <Modal.Backdrop>
                    <Modal.Container>
                        <Modal.Dialog>
                            <Modal.CloseTrigger />

                            <Modal.Header>
                                <Modal.Heading>Create Activity</Modal.Heading>
                            </Modal.Header>

                            <Modal.Body>
                                <Form onSubmit={createActivity}>
                                    <Label htmlFor="name">Name:</Label>
                                    <Input type="text" id="name" name="name" required />

                                    <br />

                                    <Label htmlFor="description">Description</Label>
                                    <Input type="text" id="description" name="description" required />

                                    <Button type="submit">Create Activity</Button>
                                </Form>
                            </Modal.Body>
                        </Modal.Dialog>
                    </Modal.Container>
                </Modal.Backdrop>
            </Modal>

            <Modal>
                <Button>Edit Activity</Button>

                <Modal.Backdrop>
                    <Modal.Container>
                        <Modal.Dialog>
                            <Modal.CloseTrigger />

                            <Modal.Header>
                                <Modal.Heading>Edit Activity</Modal.Heading>
                            </Modal.Header>

                            <Modal.Body>
                                <Form onSubmit={getActivity}>
                                    <Label htmlFor="id">Activity id</Label>
                                    <Input type="number" id="id" name="id" />

                                    <Button type="submit">Fill in current info</Button>
                                </Form>

                                <Form onSubmit={editActivity}>
                                    <Label htmlFor="editId">Activity id</Label>
                                    <Input type="number" id="editId" name="editId" />

                                    <Button type="submit">Fill in current info</Button>

                                    <Label htmlFor="editName">New Name:</Label>
                                    <Input type="text" id="editName" name="editName" required />

                                    <Label htmlFor="editDescription">New Description</Label>
                                    <Input type="text" id="editDescription" name="editDescription" required />

                                    <Button type="submit">Edit Activity</Button>
                                </Form>
                            </Modal.Body>
                        </Modal.Dialog>
                    </Modal.Container>
                </Modal.Backdrop>
            </Modal>

            <Modal>
                <Button variant="danger">Delete Activity</Button>

                <Modal.Backdrop>
                    <Modal.Container>
                        <Modal.Dialog>
                            <Modal.CloseTrigger />

                            <Modal.Header>
                                <Modal.Heading>DELETE Activity</Modal.Heading>
                            </Modal.Header>

                            <Modal.Body>
                                <Form onSubmit={(e) => e.preventDefault()}>
                                    <Label htmlFor="deleteid">Activity Id</Label>
                                    <Input type="number" id="deleteid" name="deleteid" required />

                                    <Button type="submit" variant="danger">Delete Activity</Button>
                                </Form>
                            </Modal.Body>
                        </Modal.Dialog>
                    </Modal.Container>
                </Modal.Backdrop>
            </Modal>
        </div>
    );
};