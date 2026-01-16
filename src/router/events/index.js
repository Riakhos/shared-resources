import express from "express";
import getEvent from "./get_event.js";
import postEvent from "./post_event.js";
import putEvent from "./put_event.js";
import deleteEvent from "./delete_event.js";

const router = express.Router();

router.use("/events", getEvent);
router.use("/events", postEvent);
router.use("/events", putEvent);
router.use("/events", deleteEvent);

export default router;
