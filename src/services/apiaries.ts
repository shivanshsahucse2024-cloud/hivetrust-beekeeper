import { queryOptions } from "@tanstack/react-query";
import { http } from "./http";

export interface Apiary {
  id: string;
  name: string;
  location: string;
}

interface ApiaryListResponse {
  status: string;
  count: number;
  apiaries: Apiary[];
}

export interface CreateApiaryInput {
  name: string;
  location: string;
}

export interface ApiaryHive {
  id: string;
  hive_code: string;
  status: string;
}

export async function getApiaries(): Promise<Apiary[]> {
  const response = await http<ApiaryListResponse>("/api/apiaries");
  return response.apiaries;
}

export async function createApiary(input: CreateApiaryInput): Promise<Apiary> {
  return http<Apiary>("/api/apiaries", {
    method: "POST",
    body: JSON.stringify({ name: input.name, location: input.location }),
  });
}

export async function getApiaryHives(apiaryId: string): Promise<ApiaryHive[]> {
  return http<ApiaryHive[]>(
    `/api/apiaries/${encodeURIComponent(apiaryId)}/hives`,
  );
}

export const apiariesQuery = queryOptions({
  queryKey: ["apiaries"],
  queryFn: getApiaries,
});
