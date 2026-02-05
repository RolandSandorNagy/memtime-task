import { apiFetch } from './apiClient';
import type { Client, Project, Task, TimeEntry } from './types';

export const getClients = (limit: number, offset: number) =>
  apiFetch<Client[]>(`/clients?limit=${limit}&offset=${offset}&sortBy=name`);

export const getProjects = (clientId: number, limit: number, offset: number) =>
  apiFetch<Project[]>(`/clients/${clientId}/projects?limit=${limit}&offset=${offset}&sortBy=name`);

export const getTasks = (projectId: number, limit: number, offset: number) =>
  apiFetch<Task[]>(`/projects/${projectId}/tasks?limit=${limit}&offset=${offset}&sortBy=name`);

export const getTimeEntries = (limit: number, offset: number) =>
  apiFetch<TimeEntry[]>(`/time-entries?limit=${limit}&offset=${offset}&sortBy=createdAt&order=desc`);

export const getTimeEntryById = (id: number) =>
  apiFetch<TimeEntry>(`/time-entries/${id}`)

export const createTimeEntry = (payload: {
  taskId: number
  comment: string
  start: string
  end: string
}) =>
  apiFetch<TimeEntry>(`/time-entries`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })

export const updateTimeEntry = (
  id: number,
  payload: {
    taskId: number
    comment: string
    start: string
    end: string
  }
) =>
  apiFetch<TimeEntry>(`/time-entries/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })

export const deleteTimeEntry = (
  id: number
) =>
  apiFetch<{ message: string }>(`/time-entries/${id}`, {
    method: 'DELETE'
  })