export interface Client {
  id: number;
  name: string;
}

export interface Project {
  id: number;
  clientId: number;
  name: string;
}

export interface Task {
  id: number;
  name: string;
}

export interface TimeEntry {
  id: number;
  taskId: number;
  comment: string;
  start: string;
  end: string;
  createdAt: string;
}
