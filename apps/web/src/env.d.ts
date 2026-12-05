/// <reference types="astro/client" />
import type { AdminRole } from "@chikopi/shared";

declare global {
  namespace App {
    interface Locals {
      adminUser?: {
        id: number;
        name: string;
        email: string;
        role: AdminRole;
        lastLoginAt: string | null;
      };
    }
  }
}
