import { TestBed } from '@angular/core/testing';
import { TaskService } from './task.service';

describe('TaskService', () => {
  let service: TaskService;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(TaskService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize with default tasks if localStorage is empty', () => {
    expect(service.tasks().length).toBe(3);
    expect(service.tasks()[0].title).toBe('📚 Réviser Angular');
  });

  it('should add a new task', () => {
    service.addTask('New Test Task');
    expect(service.tasks().length).toBe(4);
    expect(service.tasks()[0].title).toBe('New Test Task');
    expect(service.tasks()[0].completed).toBe(false);

    // Verify localStorage persistence
    TestBed.flushEffects();
    const saved = localStorage.getItem('todo-tasks');
    expect(saved).toContain('New Test Task');
  });

  it('should toggle task completion state', () => {
    const tasks = service.tasks();
    const firstTask = tasks[0];
    const initialStatus = firstTask.completed;

    service.toggleTask(firstTask.id);
    expect(service.tasks()[0].completed).toBe(!initialStatus);
  });

  it('should delete a task', () => {
    const tasks = service.tasks();
    const firstTaskId = tasks[0].id;

    service.deleteTask(firstTaskId);
    expect(service.tasks().length).toBe(2);
    expect(service.tasks().find(t => t.id === firstTaskId)).toBeUndefined();
  });

  it('should filter tasks correctly', () => {
    // We start with 2 pending and 1 completed tasks by default
    service.updateFilter('pending');
    expect(service.filteredTasks().length).toBe(2);
    expect(service.filteredTasks().every(t => !t.completed)).toBe(true);

    service.updateFilter('completed');
    expect(service.filteredTasks().length).toBe(1);
    expect(service.filteredTasks().every(t => t.completed)).toBe(true);

    service.updateFilter('all');
    expect(service.filteredTasks().length).toBe(3);
  });
});
