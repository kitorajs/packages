//#region src/adapter.ts
/** Which optional mutations an adapter implements, one boolean per method. */
function inspectCapabilities(adapter) {
	return {
		createTask: typeof adapter.createTask === "function",
		updateTask: typeof adapter.updateTask === "function",
		deleteTask: typeof adapter.deleteTask === "function",
		duplicateTask: typeof adapter.duplicateTask === "function",
		moveTask: typeof adapter.moveTask === "function",
		bulkUpdate: typeof adapter.bulkUpdate === "function",
		bulkMove: typeof adapter.bulkMove === "function",
		bulkDelete: typeof adapter.bulkDelete === "function",
		addSubtask: typeof adapter.addSubtask === "function",
		createGroup: typeof adapter.createGroup === "function",
		renameGroup: typeof adapter.renameGroup === "function",
		duplicateGroup: typeof adapter.duplicateGroup === "function",
		deleteGroup: typeof adapter.deleteGroup === "function",
		reorderGroups: typeof adapter.reorderGroups === "function",
		loadGroupTasks: typeof adapter.loadGroupTasks === "function"
	};
}
//#endregion
export { inspectCapabilities };
