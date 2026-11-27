//#region src/in-memory-adapter.ts
let counter = 1;
const newId = (prefix = "t") => `${prefix}-${Date.now().toString(36)}-${(counter++).toString(36)}`;
/** A task-list adapter that keeps every group and task in memory and implements every mutation; for demos, tests and as a template. */
function createInMemoryAdapter(opts) {
	let groups = JSON.parse(JSON.stringify(opts.initial));
	const delay = opts.latencyMs ?? 0;
	const wait = (v) => delay > 0 ? new Promise((r) => setTimeout(() => r(v), delay)) : v;
	/** Recursively walk every task (including subtasks) and apply a function. */
	const mapTasks = (list, fn) => {
		const out = [];
		for (const t of list) {
			const mapped = fn(t);
			if (mapped == null) continue;
			const next = { ...mapped };
			if (next.subtasks) next.subtasks = mapTasks(next.subtasks, fn);
			out.push(next);
		}
		return out;
	};
	const findGroup = (id) => groups.find((g) => g.id === id);
	const findTask = (id) => {
		const search = (list) => {
			for (const t of list) {
				if (t.id === id) return t;
				if (t.subtasks) {
					const r = search(t.subtasks);
					if (r) return r;
				}
			}
			return null;
		};
		for (const g of groups) {
			const r = search(g.tasks);
			if (r) return r;
		}
		return null;
	};
	const cloneTask = (t) => ({
		...t,
		id: newId("t"),
		subtasks: t.subtasks?.map(cloneTask)
	});
	/**
	* Slice a group's tasks for pagination. Cursor = task id at boundary.
	* `null` after = first page. Returns the slice + pageInfo + totalCount.
	*/
	const sliceGroupTasks = (groupId, first, after) => {
		const all = findGroup(groupId)?.tasks ?? [];
		let startIdx = 0;
		if (after) {
			const i = all.findIndex((t) => t.id === after);
			if (i >= 0) startIdx = i + 1;
		}
		const slice = all.slice(startIdx, startIdx + first);
		const endIdx = startIdx + slice.length;
		return {
			tasks: JSON.parse(JSON.stringify(slice)),
			pageInfo: {
				hasNextPage: endIdx < all.length,
				endCursor: slice.length ? slice[slice.length - 1].id : null
			},
			totalCount: all.length
		};
	};
	return {
		load: () => {
			if (opts.pageSize === void 0) return wait(JSON.parse(JSON.stringify(groups)));
			const ps = opts.pageSize;
			const out = groups.map((g) => {
				const { tasks, pageInfo, totalCount } = sliceGroupTasks(g.id, ps, null);
				return {
					...JSON.parse(JSON.stringify({
						...g,
						tasks: []
					})),
					tasks,
					pageInfo,
					totalCount
				};
			});
			return wait(out);
		},
		loadGroupTasks: (groupId, args) => wait(sliceGroupTasks(groupId, args.first, args.after)),
		createTask: (groupId, title, position = "top") => {
			const task = {
				id: newId("t"),
				title,
				status: "todo",
				priority: "p2"
			};
			groups = groups.map((g) => g.id !== groupId ? g : {
				...g,
				tasks: position === "top" ? [task, ...g.tasks] : [...g.tasks, task]
			});
			return wait(task);
		},
		updateTask: (taskId, patch) => {
			groups = groups.map((g) => ({
				...g,
				tasks: mapTasks(g.tasks, (t) => t.id === taskId ? {
					...t,
					...patch
				} : t)
			}));
			return wait(void 0);
		},
		deleteTask: (taskId) => {
			groups = groups.map((g) => ({
				...g,
				tasks: mapTasks(g.tasks, (t) => t.id === taskId ? null : t)
			}));
			return wait(void 0);
		},
		duplicateTask: (taskId) => {
			const orig = findTask(taskId);
			if (!orig) throw new Error(`Task not found: ${taskId}`);
			const dup = {
				...cloneTask(orig),
				title: `${orig.title} (copy)`
			};
			groups = groups.map((g) => {
				const idx = g.tasks.findIndex((t) => t.id === taskId);
				if (idx === -1) return g;
				const next = [...g.tasks];
				next.splice(idx + 1, 0, dup);
				return {
					...g,
					tasks: next
				};
			});
			return wait(dup);
		},
		moveTask: (taskId, targetGroupId, beforeTaskId) => {
			let movedTask;
			groups = groups.map((g) => {
				const remaining = [];
				for (const t of g.tasks) if (t.id === taskId) movedTask = t;
				else remaining.push(t);
				return {
					...g,
					tasks: remaining
				};
			});
			if (!movedTask) return wait(void 0);
			groups = groups.map((g) => {
				if (g.id !== targetGroupId) return g;
				const next = [];
				let inserted = false;
				for (const t of g.tasks) {
					if (t.id === beforeTaskId) {
						next.push(movedTask);
						inserted = true;
					}
					next.push(t);
				}
				if (!inserted) next.push(movedTask);
				return {
					...g,
					tasks: next
				};
			});
			return wait(void 0);
		},
		bulkUpdate: (taskIds, patch) => {
			const idSet = new Set(taskIds);
			groups = groups.map((g) => ({
				...g,
				tasks: mapTasks(g.tasks, (t) => idSet.has(t.id) ? {
					...t,
					...patch
				} : t)
			}));
			return wait(void 0);
		},
		bulkMove: (taskIds, targetGroupId) => {
			const idSet = new Set(taskIds);
			const moved = [];
			groups = groups.map((g) => {
				const remaining = [];
				for (const t of g.tasks) if (idSet.has(t.id)) moved.push(t);
				else remaining.push(t);
				return {
					...g,
					tasks: remaining
				};
			});
			groups = groups.map((g) => g.id === targetGroupId ? {
				...g,
				tasks: [...g.tasks, ...moved]
			} : g);
			return wait(void 0);
		},
		bulkDelete: (taskIds) => {
			const idSet = new Set(taskIds);
			groups = groups.map((g) => ({
				...g,
				tasks: mapTasks(g.tasks, (t) => idSet.has(t.id) ? null : t)
			}));
			return wait(void 0);
		},
		addSubtask: (parentId, title) => {
			const sub = {
				id: newId("t"),
				title,
				status: "todo"
			};
			groups = groups.map((g) => ({
				...g,
				tasks: mapTasks(g.tasks, (t) => t.id === parentId ? {
					...t,
					subtasks: [...t.subtasks ?? [], sub]
				} : t)
			}));
			return wait(sub);
		},
		createGroup: (title) => {
			const g = {
				id: newId("list"),
				title,
				tasks: []
			};
			groups = [...groups, g];
			return wait(g);
		},
		renameGroup: (groupId, title) => {
			groups = groups.map((g) => g.id === groupId ? {
				...g,
				title
			} : g);
			return wait(void 0);
		},
		duplicateGroup: (groupId) => {
			const orig = findGroup(groupId);
			if (!orig) throw new Error(`Group not found: ${groupId}`);
			const dup = {
				...orig,
				id: newId("list"),
				title: `${orig.title} (copy)`,
				tasks: orig.tasks.map(cloneTask),
				collapsed: false
			};
			const idx = groups.findIndex((g) => g.id === groupId);
			const next = [...groups];
			next.splice(idx + 1, 0, dup);
			groups = next;
			return wait(dup);
		},
		deleteGroup: (groupId) => {
			groups = groups.filter((g) => g.id !== groupId);
			return wait(void 0);
		},
		reorderGroups: (orderedIds) => {
			const byId = Object.fromEntries(groups.map((g) => [g.id, g]));
			groups = orderedIds.map((id) => byId[id]).filter(Boolean);
			return wait(void 0);
		}
	};
}
//#endregion
export { createInMemoryAdapter };
