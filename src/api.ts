// All calls to the Spring Boot backend live in this file.

// Where the backend lives.
// - VITE_API_URL empty ("") -> relative URLs like "/api/...", which the Vite proxy forwards to the backend
// - VITE_API_URL not set at all -> http://localhost:8080
// - anything else -> that URL
const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8080').trim()

// ---------- Types (match the backend DTOs) ----------

export type Household = {
  id: number
  name: string
  inviteCode: string
  createdAt: string
}

export type Flatmate = {
  id: number
  name: string
  createdAt: string
}

export type CleaningTask = {
  id: number
  name: string
  createdAt: string
}

export type PlanEntry = {
  taskId: number
  taskName: string
  flatmateId: number
  flatmateName: string
  assignmentId: number | null // null in the preview for weeks that are not saved yet
  done: boolean
}

// Preview: key is a date like "2026-12-14", value is that week's plan.
export type PlanPreview = Record<string, PlanEntry[]>

export type Stats = {
  flatmateId?: number // not sent by the backend yet; the Stats page falls back to the name
  flatmateName: string
  doneCount: number
  openCount: number
}

// ---------- Fetch helper ----------

// GET requests that are still running, keyed by URL.
// If the same GET is asked for again while the first one is running, both callers share the same answer.
// Why: React StrictMode runs effects twice in development, and GET /api/plan creates this week's plan
// in the backend, so two parallel calls would create it twice. Once a request is finished it is removed,
// so later loads (and "Try again") always fetch fresh data.
const runningGets = new Map<string, Promise<unknown>>()

// Sends a request and returns the parsed JSON.
// If the backend answers with an error ({status, message, timeStamp}), it throws an Error with that message.
function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  if (method !== 'GET') return sendRequest<T>(path, method, body)

  const running = runningGets.get(path)
  if (running) return running as Promise<T>

  const promise = sendRequest<T>(path, method).finally(() => runningGets.delete(path))
  runningGets.set(path, promise)
  return promise
}

async function sendRequest<T>(path: string, method: string, body?: unknown): Promise<T> {
  const response = await fetch(API_URL + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try {
      const error = await response.json()
      if (error.message) message = error.message
    } catch {
      // body was not JSON, keep the default message
    }
    throw new Error(message)
  }

  // 204 No Content has no body
  if (response.status === 204) return undefined as T
  return response.json()
}

// ---------- Households ----------

export function createHousehold(name: string) {
  return request<Household>('/api/households', 'POST', { name })
}

// Join returns the new flatmate plus the household they joined.
export type JoinResponse = Flatmate & { householdId: number }

export function joinHousehold(name: string, inviteCode: string) {
  return request<JoinResponse>('/api/households/join', 'POST', { name, inviteCode })
}

export function getHousehold(id: number) {
  return request<Household>(`/api/households/${id}`)
}

// Finds a WG by its invite code without joining it (used by "Already in this WG?")
export function getHouseholdByInviteCode(inviteCode: string) {
  return request<Household>(`/api/households/invite/${encodeURIComponent(inviteCode)}`)
}

// ---------- Flatmates ----------

export function getFlatmates(householdId: number) {
  return request<Flatmate[]>(`/api/flatmates?householdId=${householdId}`)
}

export function getFlatmate(id: number) {
  return request<Flatmate>(`/api/flatmates/${id}`)
}

export function renameFlatmate(id: number, name: string) {
  return request<Flatmate>(`/api/flatmates/${id}`, 'PUT', { name })
}

export function deleteFlatmate(id: number) {
  return request<void>(`/api/flatmates/${id}`, 'DELETE')
}

// ---------- Cleaning tasks ----------

export function addTask(name: string, householdId: number) {
  return request<CleaningTask>('/api/tasks', 'POST', { name, householdId })
}

export function getTasks(householdId: number) {
  return request<CleaningTask[]>(`/api/tasks?householdId=${householdId}`)
}

export function getTask(id: number) {
  return request<CleaningTask>(`/api/tasks/${id}`)
}

export function renameTask(id: number, name: string, householdId: number) {
  return request<CleaningTask>(`/api/tasks/${id}`, 'PUT', { name, householdId })
}

export function deleteTask(id: number) {
  return request<void>(`/api/tasks/${id}`, 'DELETE')
}

// ---------- Plan ----------

// date is optional, format "YYYY-MM-DD". Without it the backend uses today.
export function getPlan(householdId: number, date?: string) {
  const dateParam = date ? `&date=${date}` : ''
  return request<PlanEntry[]>(`/api/plan?householdId=${householdId}${dateParam}`)
}

export function getPlanPreview(householdId: number) {
  return request<PlanPreview>(`/api/plan/preview?householdId=${householdId}`)
}

// Change who does which chore in one week (this week or a later one).
// weekStart is that week's Monday, format "YYYY-MM-DD".
export function editWeek(
  householdId: number,
  weekStart: string,
  entries: { taskId: number; flatmateId: number }[],
) {
  return request<PlanEntry[]>('/api/plan/week', 'PUT', { householdId, weekStart, entries })
}

// ---------- Assignments ----------

export function markAssignmentDone(id: number) {
  return request<void>(`/api/assignments/${id}/done`, 'PUT')
}

// ---------- Stats ----------

export function getStats(householdId: number) {
  return request<Stats[]>(`/api/stats?householdId=${householdId}`)
}

// ---------- Push notifications ----------

export type PushSubscriptionRequest = {
  flatmateId: number
  endpoint: string
  keys: { p256dh: string; auth: string }
}

// Saves this device's push subscription for the flatmate (the backend updates it if it already exists)
export function subscribeToPush(subscription: PushSubscriptionRequest) {
  return request<void>('/api/push/subscribe', 'POST', subscription)
}
