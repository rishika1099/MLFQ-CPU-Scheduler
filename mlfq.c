// Two-level feedback queue CPU scheduler simulation.
//
// Level 1: preemptive priority (lower number = higher priority)
// Level 2: round robin for processes preempted in level 1. Runs only when no
//          process is ready in level 1, and a time slice is never cut short.

#include <stdio.h>
#include <stdlib.h>

#define MAX_PROCESSES 1000
#define TIME_QUANTUM 4
#define NONE -1

enum state { LEVEL1, LEVEL2, COMPLETED };

struct process
{
    int arrival, burst, left_burst, priority, pid;
    long long completion, turn, waiting;
    enum state state;
    char name[1000];
};

static struct process process[MAX_PROCESSES];

// Circular queue. A process is in it at most once, so it can never hold more
// than MAX_PROCESSES entries.
static int queue[MAX_PROCESSES];
static int front = 0, count = 0;

static void addToQueue(int i)
{
    if (count == MAX_PROCESSES)
    {
        fprintf(stderr, "Queue overflow\n");
        exit(1);
    }
    queue[(front + count) % MAX_PROCESSES] = i;
    count++;
}

// Returns NONE when the queue is empty, which is never a valid process index.
static int deleteFromQueue(void)
{
    if (count == 0)
        return NONE;
    int i = queue[front];
    front = (front + 1) % MAX_PROCESSES;
    count--;
    return i;
}

// Highest priority process that has arrived and is still in level 1.
// The running process keeps the CPU on a tie; otherwise the first entered wins.
static int pickLevel1(int no_p, long long time, int current)
{
    int best = current;
    for (int i = 0; i < no_p; i++)
    {
        if (process[i].state != LEVEL1 || process[i].arrival > time)
            continue;
        if (best == NONE || process[i].priority < process[best].priority)
            best = i;
    }
    return best;
}

// Earliest arrival later than time, or NONE if everything has arrived.
static long long nextArrival(int no_p, long long time)
{
    long long next = NONE;
    for (int i = 0; i < no_p; i++)
    {
        if (process[i].arrival > time && (next == NONE || process[i].arrival < next))
            next = process[i].arrival;
    }
    return next;
}

static void complete(int i, long long time)
{
    process[i].completion = time;
    process[i].turn = time - process[i].arrival;
    process[i].waiting = process[i].turn - process[i].burst;
    process[i].state = COMPLETED;
}

static void run(int no_p)
{
    long long time = 0;
    int current = NONE; // process running in level 1
    int completed = 0;

    while (completed < no_p)
    {
        int next = pickLevel1(no_p, time, current);
        long long arrival = nextArrival(no_p, time);

        if (next != NONE)
        {
            if (current != NONE && next != current)
            {
                process[current].state = LEVEL2;
                addToQueue(current);
            }
            current = next;

            // run until it finishes or a new arrival might preempt it
            long long slice = process[current].left_burst;
            if (arrival != NONE && arrival - time < slice)
                slice = arrival - time;
            time += slice;
            process[current].left_burst -= (int)slice;
            if (process[current].left_burst == 0)
            {
                complete(current, time);
                completed++;
                current = NONE;
            }
        }
        else if (count > 0)
        {
            int i = deleteFromQueue();
            int slice = process[i].left_burst < TIME_QUANTUM ? process[i].left_burst : TIME_QUANTUM;
            time += slice;
            process[i].left_burst -= slice;
            if (process[i].left_burst == 0)
            {
                complete(i, time);
                completed++;
            }
            else
                addToQueue(i);
        }
        else
            time = arrival; // CPU is idle: jump to the next arrival
    }
}

static void sortByPriority(int no_p)
{
    for (int i = 0; i < no_p - 1; i++)
    {
        for (int j = 0; j < no_p - i - 1; j++)
        {
            if (process[j].priority > process[j + 1].priority)
            {
                struct process temp = process[j];
                process[j] = process[j + 1];
                process[j + 1] = temp;
            }
        }
    }
}

static void display(int no_p)
{
    double avgw = 0, avgt = 0;
    printf("\n%-14s  %-10s  %12s  %10s  %15s  %16s  %12s", "Process name", "Pid", "Arrival time", "Burst time",
           "Completion time", "Turn Around time", "Waiting time");
    for (int i = 0; i < no_p; i++)
    {
        printf("\n%-14s  %-10d  %12d  %10d  %15lld  %16lld  %12lld", process[i].name, process[i].pid,
               process[i].arrival, process[i].burst, process[i].completion, process[i].turn, process[i].waiting);
        avgw += process[i].waiting;
        avgt += process[i].turn;
    }
    printf("\n\nAverage Waiting Time : %.2f", avgw / no_p);
    printf("\nAverage Turn Around Time : %.2f\n", avgt / no_p);
}

static int readInt(const char *prompt, int min, const char *error)
{
    int value;
    printf("%s", prompt);
    if (scanf("%d", &value) != 1 || value < min)
    {
        fprintf(stderr, "\n%s\n", error);
        exit(1);
    }
    return value;
}

int main(void)
{
    printf("\n--------Multilevel Feedback Queue Scheduling Algorithm--------\n");
    int no_p = readInt("\nEnter no. of processes : ", 1, "Number of processes must be at least 1.");
    if (no_p > MAX_PROCESSES)
    {
        fprintf(stderr, "\nAt most %d processes are supported.\n", MAX_PROCESSES);
        return 1;
    }

    for (int i = 0; i < no_p; i++)
    {
        printf("\nEnter the process name : ");
        if (scanf("%999s", process[i].name) != 1)
        {
            fprintf(stderr, "\nMissing process name.\n");
            return 1;
        }
        process[i].arrival = readInt("\nEnter arrival time : ", 0, "Arrival time must be a whole number, 0 or more.");
        process[i].burst = readInt("Enter burst time : ", 1, "Burst time must be a whole number, 1 or more.");
        process[i].priority = readInt("Enter priority : ", -2147483647 - 1, "Priority must be a whole number.");
        process[i].left_burst = process[i].burst;
        process[i].state = LEVEL1;
        process[i].pid = rand();
    }

    run(no_p);
    sortByPriority(no_p);
    display(no_p);
    return 0;
}
