-- CreateTable
CREATE TABLE "DashboardFormData" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "businessIdentity" JSONB,
    "compliance" JSONB,
    "beneficialOwnership" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DashboardFormData_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DashboardFormData_userId_key" ON "DashboardFormData"("userId");

-- AddForeignKey
ALTER TABLE "DashboardFormData" ADD CONSTRAINT "DashboardFormData_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
