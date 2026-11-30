import {
    handleAssistantMessage
} from "../services/assistantService.js";

export const getAssistantResponse = async (req, res, next) => {
    try {
        const reply = await handleAssistantMessage(
            req.body?.command
        );

        return res.status(200).json({
            success: true,
            message: "Assistant response generated",
            data: { reply }
        });

    } catch (error) {
        next(error);
    }
};