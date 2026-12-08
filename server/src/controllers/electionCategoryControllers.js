import {
  createElectionCategoryService,
  getElectionCategoriesService,
  updateElectionCategoryService,
  deactivateElectionCategoryService,
  activateElectionCategoryService,
} from "../services/electionCategoryServices.js";

const createElectionCategory = async (req, res) => {
  try {
    const { electionId } = req.params;
    const { name, description, displayOrder } = req.body;

    const teacherId = req.user.id;

    const category = await createElectionCategoryService({
      electionId,
      name,
      description,
      displayOrder,
      teacherId,
    });

    return res.status(201).json({
      success: true,
      message: "Election category created successfully",
      data: category,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create election category",
      data: null,
    });
  }
};

const getElectionCategories = async (req, res) => {
  try {
    const { electionId } = req.params;
    const includeInactive = req.user.role === "Teacher";
    const categories = await getElectionCategoriesService(
      electionId,
      includeInactive,
    );

    return res.status(200).json({
      success: true,
      message: "Election categories fetched successfully",
      data: categories,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to fetch election categories",
      data: null,
    });
  }
};

const updateElectionCategory = async (req, res) => {
  try {
    const { electionId, categoryId } = req.params;
    const { name, description } = req.body;
    const teacherId = req.user.id;
    const category = await updateElectionCategoryService({
      electionId,
      categoryId,
      name,
      description,
      teacherId,
    });
    return res.status(200).json({
      success: true,
      message: "Election category updated successfully",
      data: category,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to update election category",
      data: null,
    });
  }
};

const deactivateElectionCategory = async (req, res) => {
  try {
    const { electionId, categoryId } = req.params;
    const teacherId = req.user.id;
    const category = await deactivateElectionCategoryService({
      electionId,
      categoryId,
      teacherId,
    });
    return res.status(200).json({
      success: true,
      message: "Election post deactivated successfully",
      data: category,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to deactivate election post",
      data: null,
    });
  }
};

const activateElectionCategory = async (req, res) => {
  try {
    const { electionId, categoryId } = req.params;

    const result = await activateElectionCategoryService({
      electionId,
      categoryId,
      teacherId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Post reactivated successfully.",
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

export {
  createElectionCategory,
  getElectionCategories,
  updateElectionCategory,
  deactivateElectionCategory,
  activateElectionCategory,
};
