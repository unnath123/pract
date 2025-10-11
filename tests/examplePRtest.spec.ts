import { test, expect } from '@playwright/test';

test("API test", async ({ request }) => {

    const response = await request.get("https://reqres.in/api/users/2");
    console.log(await response.json());
    console.log("one")

    console.log("one")

    console.log("one")

    console.log("one")
})