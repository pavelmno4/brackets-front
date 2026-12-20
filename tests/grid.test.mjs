import test from 'node:test';
import assert from 'node:assert/strict';
import { canSelectWinner, canSwap, medalIds } from '../.svelte-kit/unit/util/gridRules.js';

function bracket(occupied = ['a', 'b', 'c']) {
	const nodes = ['a', 'b', 'c', 'semi', 'final', 'bye1', 'bye2'].map((id) => ({
		id,
		data: occupied.includes(id) ? { participantId: id, winner: false } : null
	}));
	const edges = [
		['a', 'semi'],
		['b', 'semi'],
		['semi', 'final'],
		['c', 'final'],
		['bye1', 'c'],
		['bye2', 'c']
	].map(([source, target]) => ({ id: source, source, target }));
	return { nodes, edges };
}

test('a match requires both opponents', () => {
	assert.equal(canSelectWinner(bracket(), 'semi'), true);
	assert.equal(canSelectWinner(bracket(), 'final'), false);
	assert.equal(canSelectWinner(bracket(['semi', 'c']), 'final'), true);
	assert.equal(canSelectWinner(bracket(), 'a'), false);
});

test('a bye can be swapped with a seed but its empty children cannot', () => {
	assert.equal(canSwap(bracket(), 'c', 'a'), true);
	assert.equal(canSwap(bracket(), 'bye1', 'a'), false);
});

test('unknown, repeated and unfilled positions cannot be swapped', () => {
	for (const id of ['unknown', 'a', 'semi']) assert.equal(canSwap(bracket(), 'a', id), false);
});

test('a recorded result locks both positions', () => {
	const grid = bracket(['a', 'b', 'c', 'semi']);
	for (const id of ['a', 'b', 'semi']) assert.equal(canSwap(grid, id, 'c'), false);
});

test('round robin positions cannot move between matches', () => {
	const grid = bracket();
	grid.edges = grid.edges.filter((edge) => edge.source !== 'semi');
	assert.equal(canSwap(grid, 'a', 'c'), false);
	assert.equal(canSwap(grid, 'a', 'b'), true);
});

test('an empty pedestal serializes as explicit nulls', () => {
	const form = new FormData();
	form.set('firstPlace', 'undefined');
	form.set('secondPlace', '');
	assert.deepEqual(medalIds(form), {
		firstPlaceParticipantId: null,
		secondPlaceParticipantId: null,
		thirdPlaceParticipantId: null
	});
});

test('duplicate medalists are rejected without reordering positions', () => {
	const form = new FormData();
	form.set('firstPlace', 'A');
	form.set('thirdPlace', 'A');
	assert.equal(medalIds(form), null);
	form.set('thirdPlace', 'B');
	assert.deepEqual(medalIds(form), {
		firstPlaceParticipantId: 'A',
		secondPlaceParticipantId: null,
		thirdPlaceParticipantId: 'B'
	});
});
