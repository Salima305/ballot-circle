import Election from "../models/Election.js";
import ElectionCategory from "../models/ElectionCategory.js";

const createElectionCategoryService = async ({
  electionId,
  name,
  description,
  displayOrder,
  teacherId,
}) => {
  if (!electionId) {
    throw new Error("Election ID is required");
  }

  if (!name || name.trim() === "") {
    throw new Error("Category name is required");
  }

  if (!teacherId) {
    throw new Error("Teacher authentication is required");
  }

  const election = await Election.findById(electionId);

  if (!election) {
    throw new Error("Election not found");
  }

  if (election.createdBy.toString() !== teacherId.toString()) {
    throw new Error("You are not allowed to manage this election");
  }

  if (election.status !== "draft") {
    throw new Error("Categories can only be added to a draft election");
  }

  const existingCategory = await ElectionCategory.findOne({
    electionId,
    name: name.trim(),
  });

  if (existingCategory) {
    throw new Error(
      "A category with the same name already exists in this election",
    );
  }

  const category = await ElectionCategory.create({
    electionId,
    name: name.trim(),
    description: description?.trim() || "",
    displayOrder: displayOrder ?? 0,
  });

  return category;
};

const getElectionCategoriesService = async (
  electionId,
  includeInactive = false,
) => {
  if (!electionId) {
    throw new Error("Election ID is required");
  }

  const election = await Election.findById(electionId);

  if (!election) {
    throw new Error("Election not found");
  }

  const filter = {
    electionId,
  };

  if (!includeInactive) {
    filter.isActive = true;
  }

  const categories = await ElectionCategory.find(filter).sort({
    displayOrder: 1,
    createdAt: 1,
  });
  return categories;
};

const updateElectionCategoryService = async ({
  electionId,
  categoryId,
  name,
  description,
  teacherId,
}) => {
  if (!electionId) {
    throw new Error("Election ID is required");
  }
  if (!categoryId) {
    throw new Error("Category ID is required");
  }

  if (!name || name.trim() === "") {
    throw new Error("Category name is required");
  }

  if (!teacherId) {
    throw new Error("Teacher authentication is required");
  }

  const election = await Election.findById(electionId);

  if (!election) {
    throw new Error("Election not found");
  }
  if (election.createdBy.toString() !== teacherId.toString()) {
    throw new Error("You are not allowed to manage this election");
  }
  if (election.status !== "draft") {
    throw new Error("Categories can only be edited in a draft election");
  }
  const category = await ElectionCategory.findOne({
    _id: categoryId,
    electionId,
  });

  if (!category) {
    throw new Error("Category not found");
  }
  const existingCategory = await ElectionCategory.findOne({
    electionId,
    name: name.trim(),
    _id: { $ne: categoryId },
  });

  if (existingCategory) {
    throw new Error(
      "A category with the same name already exists in this election",
    );
  }
  category.name = name.trim();
  category.description = description?.trim() || "";
  await category.save();
  return category;
};

const deactivateElectionCategoryService = async ({
  electionId,
  categoryId,
  teacherId,
}) => {
  if (!electionId) {
    throw new Error("Election ID is required");
  }

  if (!categoryId) {
    throw new Error("Category ID is required");
  }

  if (!teacherId) {
    throw new Error("Teacher authentication is required");
  }

  const election = await Election.findById(electionId);

  if (!election) {
    throw new Error("Election not found");
  }

  if (election.createdBy.toString() !== teacherId.toString()) {
    throw new Error("You are not allowed to manage this election");
  }

  if (election.status !== "draft") {
    throw new Error("Posts can only be deactivated in a draft election");
  }

  const category = await ElectionCategory.findOne({
    _id: categoryId,
    electionId,
  });
  if (!category) {
    throw new Error("Post not found");
  }
  if (!category.isActive) {
    throw new Error("Post is already inactive");
  }
  category.isActive = false;
  await category.save();
  return category;
};
const activateElectionCategoryService = async ({
  electionId,
  categoryId,
  teacherId,
}) => {
  if (!electionId) throw new Error("Election ID is required");
  if (!categoryId) throw new Error("Category ID is required");
  if (!teacherId) throw new Error("Teacher authentication is required");

  const election = await Election.findById(electionId);

  if (!election) {
    throw new Error("Election not found");
  }

  if (election.createdBy.toString() !== teacherId.toString()) {
    throw new Error("You are not allowed to manage this election");
  }

  if (election.status !== "draft") {
    throw new Error("Posts can only be reactivated in a draft election");
  }

  const category = await ElectionCategory.findOne({
    _id: categoryId,
    electionId,
  });

  if (!category) {
    throw new Error("Post not found");
  }

  if (category.isActive) {
    throw new Error("Post is already active");
  }

  category.isActive = true;

  await category.save();

  return category;
};
export {
  createElectionCategoryService,
  getElectionCategoriesService,
  updateElectionCategoryService,
  deactivateElectionCategoryService,
  activateElectionCategoryService,
};
