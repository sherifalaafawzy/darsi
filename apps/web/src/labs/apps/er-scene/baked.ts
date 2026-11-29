/**
 * What Gemini Robotics-ER 2 (gemini-robotics-er-2-preview) answered about this lab's scene, rendered from sceneSvg() at
 * 1000 × 1000 and asked once at authoring time (H:/tmp/robotics-gen/er2/er2.mjs, 18 Nov 2026). Each answer was checked
 * against TRUTH (points on their object, boxes over 50% overlap, a trajectory that misses the cup, the right object and
 * progress) and reviewed before it was baked in. The lab never calls a model. `raw` is the model's own text.
 * Review notes: it called the cup "mug" (same object); in frame 3 its reason says "preparing to pick it up" though the
 * banana is already lifted: the verdict is right but the reason is wrong, a useful example of checking a model (the lab's
 * "Check the model" mission asks the learner to find it).
 * Nov 2026: the scene was redrawn with shading, shadows and a realistic banana, keeping every object inside the same
 * TRUTH box, so these answers still describe where everything is; the model was not asked again about the new drawing.
 */
import type { Box, ObjId, Progress, YX } from "./model";
export const BAKED: {
  model: string; reviewed: string;
  points: { raw: string; items: { label: ObjId; point: YX }[] };
  boxes: { raw: string; items: { label: ObjId; box_2d: Box }[] };
  trajectory: { raw: string; points: YX[] };
  qa: Record<"closest" | "right" | "between" | "front", { raw: string; answer: ObjId }>;
  progress: { raw: string; verdict: Progress }[];
} = {
  model: "gemini-robotics-er-2-preview", reviewed: "2026-11-18",
  points: { raw: "[{\"point\":[572,429],\"label\":\"cup\"},{\"point\":[619,655],\"label\":\"bowl\"},{\"point\":[677,222],\"label\":\"banana\"},{\"point\":[479,879],\"label\":\"bag\"}]", items: [{ label: "cup", point: [572,429] }, { label: "bowl", point: [619,655] }, { label: "banana", point: [677,222] }, { label: "bag", point: [479,879] }] },
  boxes: { raw: "[{\"box_2d\":[636,118,709,332],\"label\":\"the banana\"},{\"box_2d\":[495,384,648,505],\"label\":\"the cup\"},{\"box_2d\":[558,540,680,771],\"label\":\"the bowl\"},{\"box_2d\":[342,800,610,960],\"label\":\"the bag\"}]", items: [{ label: "banana", box_2d: [636,118,709,332] }, { label: "cup", box_2d: [495,384,648,505] }, { label: "bowl", box_2d: [558,540,680,771] }, { label: "bag", box_2d: [342,800,610,960] }] },
  trajectory: { raw: "[{\"point\":[694,224],\"label\":\"0\"},{\"point\":[550,224],\"label\":\"1\"},{\"point\":[420,300],\"label\":\"2\"},{\"point\":[380,450],\"label\":\"3\"},{\"point\":[420,600],\"label\":\"4\"},{\"point\":[520,655],\"label\":\"5\"},{\"point\":[610,655],\"label\":\"6\"}]", points: [[694,224], [550,224], [420,300], [380,450], [420,600], [520,655], [610,655]] },
  qa: {
    closest: { raw: "the cup: The cup is located immediately to the right of the banana, making it the closest object.", answer: "cup" },
    right: { raw: "the bag: The bag is located on the far right side of the image, to the right of the banana, the cup, and the bowl.", answer: "bag" },
    between: { raw: "mug: The red mug is positioned between the yellow banana on its left and the blue bowl on its right.", answer: "cup" },
    front: { raw: "the banana: Its bottom edge is positioned lowest in the image, indicating it is closest to the camera.", answer: "banana" },
  },
  progress: [
    { raw: "not-started: The banana is still on the table and the robot gripper is empty and raised.", verdict: "not-started" },
    { raw: "in-progress: The gripper is positioned above the banana, preparing to grasp it, but the banana has not yet been moved to the bowl.", verdict: "in-progress" },
    { raw: "in-progress: The gripper is positioned directly above the banana, preparing to pick it up.", verdict: "in-progress" },
    { raw: "done: The banana is already placed inside the blue bowl, and the gripper is empty and raised.", verdict: "done" },
  ],
};
