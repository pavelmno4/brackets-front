import type { Grid } from '../types/competition/Grid';

export function canSelectWinner(grid: Grid, match: string) {
	const children = grid.edges.filter(edge => edge.target === match);
	return children.length === 2 && children.every(edge =>
		grid.nodes.some(node => node.id === edge.source && node.data)
	);
}

export function canSwap(grid: Grid, first: string, second: string) {
	const nodes = new Map(grid.nodes.map(node => [node.id, node]));
	const parents = new Map(grid.edges.map(edge => [edge.source, edge.target]));
	function root(id: string): string | undefined {
		if (!nodes.get(id)?.data) return;
		if (grid.edges.some(edge => edge.target === id && nodes.get(edge.source)?.data)) return;
		const visited = new Set<string>();
		while (parents.has(id)) {
			if (visited.has(id)) return;
			visited.add(id);
			id = parents.get(id)!;
			if (!nodes.has(id) || nodes.get(id)?.data) return;
		}
		return id;
	}
	const tree = root(first);
	return first !== second && tree !== undefined && tree === root(second);
}

export function medalIds(data: FormData) {
	const place = (field: string) => {
		const value = data.get(field);
		return typeof value === 'string' && value && value !== 'undefined' ? value : null;
	};
	const ids = [place('firstPlace'), place('secondPlace'), place('thirdPlace')];
	const selected = ids.filter(Boolean);
	if (new Set(selected).size !== selected.length) return null;
	return {
		firstPlaceParticipantId: ids[0],
		secondPlaceParticipantId: ids[1],
		thirdPlaceParticipantId: ids[2]
	};
}
