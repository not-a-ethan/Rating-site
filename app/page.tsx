"use client";

import styles from "./page.module.css";

export default function Page() {
    return (
        <div className={`${styles.page}`}>
            <h1>Rating Site</h1>

            <p>This site normal users can rate all diffrant activties. This is aimed at orgs. Ex: A carnivil would use it and partrons can rate the diffrent booths.</p>

            <p>To navigate the site see the links in the footer below to see more of the site!</p>
        </div>
    );
};