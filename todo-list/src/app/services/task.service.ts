import { Injectable, signal, computed, effect } from '@angular/core';
import { Task } from '../models/task';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  // Read tasks from localStorage or initialize with defaults if empty
  private readonly STORAGE_KEY = 'todo-tasks';
  
  tasks = signal<Task[]>(this.loadTasks());
  filter = signal<'all' | 'pending' | 'completed'>('all');

  // Computed signal for filtered tasks
  filteredTasks = computed(() => {
    const allTasks = this.tasks();
    const currentFilter = this.filter();

    switch (currentFilter) {
      case 'pending':
        return allTasks.filter(t => !t.completed);
      case 'completed':
        return allTasks.filter(t => t.completed);
      case 'all':
      default:
        return allTasks;
    }
  });

  // Computed signals for counts
  totalCount = computed(() => this.tasks().length);
  pendingCount = computed(() => this.tasks().filter(t => !t.completed).length);
  completedCount = computed(() => this.tasks().filter(t => t.completed).length);

  constructor() {
    // Automatically save tasks to local storage when they change
    effect(() => {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.tasks()));
    });
  }

  private loadTasks(): Task[] {
    const data = localStorage.getItem(this.STORAGE_KEY);
    if (data) {
      try {
        return JSON.parse(data);
      } catch (e) {
        console.error('Error parsing tasks from local storage', e);
        return this.getDefaultTasks();
      }
    }
    return this.getDefaultTasks();
  }

  private getDefaultTasks(): Task[] {
    return [
      { id: '1', title: '📚 Réviser Angular', completed: false, createdAt: new Date().toISOString() },
      { id: '2', title: '💻 Faire les exercices', completed: false, createdAt: new Date().toISOString() },
      { id: '3', title: '📝 Terminer le projet', completed: true, createdAt: new Date().toISOString() },
    ];
  }

  addTask(title: string): void {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    const newTask: Task = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      title: trimmedTitle,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    this.tasks.update(tasks => [newTask, ...tasks]);
  }

  toggleTask(id: string): void {
    this.tasks.update(tasks =>
      tasks.map(t => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }

  deleteTask(id: string): void {
    this.tasks.update(tasks => tasks.filter(t => t.id !== id));
  }

  updateFilter(newFilter: 'all' | 'pending' | 'completed'): void {
    this.filter.set(newFilter);
  }
}
