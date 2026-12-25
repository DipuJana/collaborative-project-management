import prisma from "../config/prisma.js";
import { AppError } from "../errors/app.error.js";
import { generateProjectCode } from "../utils/projectCode.js";

const MAX_CODE_GENERATION_ATTEMPTS = 5;

function isCodeUniqueViolation(error: unknown): boolean {
  if (
    typeof error !== "object" ||
    error === null ||
    !("code" in error) ||
    error.code !== "P2002"
  ) {
    return false;
  }

  const meta =
    "meta" in error && typeof error.meta === "object" && error.meta !== null
      ? (error.meta as { target?: unknown })
      : undefined;

  if (!meta?.target) return true;
  if (Array.isArray(meta.target)) return meta.target.includes("code");
  return typeof meta.target === "string" && meta.target.includes("code");
}

export async function createProject(
  ownerId: bigint,
  name: string,
  description?: string,
) {
  for (let attempt = 1; attempt <= MAX_CODE_GENERATION_ATTEMPTS; attempt++) {
    const code = generateProjectCode(8);

    try {
      return await prisma.$transaction(async (tx) => {
        const project = await tx.project.create({
          data: {
            name,
            description: description ?? null,
            code,
            ownerId,
          },
        });

        await tx.projectMember.create({
          data: {
            projectId: project.id,
            userId: ownerId,
            role: "OWNER",
          },
        });

        return {
          id: project.id.toString(),
          name: project.name,
          code: project.code,
          description: project.description,
          ownerId: project.ownerId.toString(),
          createdAt: project.createdAt,
        };
      });
    } catch (error) {
      if (isCodeUniqueViolation(error) && attempt < MAX_CODE_GENERATION_ATTEMPTS) {
        continue;
      }

      if (isCodeUniqueViolation(error)) {
        throw new AppError("Failed to generate a unique project code", 500);
      }

      throw error;
    }
  }

  throw new AppError("Failed to generate a unique project code", 500);
}

export async function getUserProjects(userId: bigint) {
  const memberships = await prisma.projectMember.findMany({
    where: {
      userId,
    },
    include: {
      project: true,
    },
    orderBy: {
      project: {
        createdAt: "desc",
      },
    },
  });

  return memberships.map((membership) => ({
    id: membership.project.id.toString(),
    name: membership.project.name,
    code: membership.project.code,
    description: membership.project.description,
    ownerId: membership.project.ownerId.toString(),
    role: membership.role,
    createdAt: membership.project.createdAt,
    updatedAt: membership.project.updatedAt,
  }));
}

export async function getProjectById(
  projectId: bigint,
  userId: bigint,
) {
  const membership = await prisma.projectMember.findUnique({
    where: {
      projectId_userId: {
        projectId,
        userId,
      },
    },
    include: {
      project: true,
    },
  });

  if (!membership) {
    throw new AppError("Project not found", 404);
  }

  return {
    id: membership.project.id.toString(),
    name: membership.project.name,
    code: membership.project.code,
    description: membership.project.description,
    ownerId: membership.project.ownerId.toString(),
    role: membership.role,
    createdAt: membership.project.createdAt,
    updatedAt: membership.project.updatedAt,
  };
}

export async function updateProject(
  projectId: bigint,
  userId: bigint,
  data: {
    name?: string;
    description?: string | null;
  }
) {
  const membership = await prisma.projectMember.findUnique({
    where: {
      projectId_userId: {
        projectId,
        userId,
      },
    },
  });

  if (!membership) {
    throw new AppError("Project not found", 404);
  }

  if (
    membership.role !== "OWNER" &&
    membership.role !== "ADMIN"
  ) {
    throw new AppError(
      "You do not have permission to update this project",
      403
    );
  }

  const project = await prisma.project.update({
    where: {
      id: projectId,
    },
    data: {
      ...(data.name !== undefined && {
        name: data.name,
      }),
      ...(data.description !== undefined && {
        description: data.description,
      }),
    },
  });

  return {
    id: project.id.toString(),
    name: project.name,
    code: project.code,
    description: project.description,
    ownerId: project.ownerId.toString(),
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
}

export async function deleteProject(
  projectId: bigint,
  userId: bigint
) {
  const membership = await prisma.projectMember.findUnique({
    where: {
      projectId_userId: {
        projectId,
        userId,
      },
    },
  });

  if (!membership) {
    throw new AppError("Project not found", 404);
  }

  if (membership.role !== "OWNER") {
    throw new AppError(
      "Only the project owner can delete the project",
      403
    );
  }

  await prisma.project.delete({
    where: {
      id: projectId,
    },
  });
}