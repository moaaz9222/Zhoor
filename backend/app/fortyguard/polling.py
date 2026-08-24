import asyncio

async def poll_activity(client, activity_id: str, max_retries: int = 3, base_delay: float = 2.0):
    for i in range(max_retries):
        res = await client.check_status(activity_id)
        if res.get("status") == "COMPLETED":
            return res.get("data")
        await asyncio.sleep(base_delay * (2 ** i))
    return None
