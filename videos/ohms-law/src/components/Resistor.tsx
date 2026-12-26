import React from 'react';
import {toPath, zigzag} from '../geometry';
import {Wire} from './Wire';
/** Animate `length` to stretch it: the zigzag thins slightly as it gets longer, like a spring. */
export const resistorWidth = (length: number) => 42 - (length - 230)*.045;
export const Resistor: React.FC<{length: number; start: number}> = ({length, start}) => <Wire d={toPath(zigzag(length, resistorWidth(length)))} start={start} duration={32} />;
