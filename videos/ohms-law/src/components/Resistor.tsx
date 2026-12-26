import React from 'react';
import {toPath, zigzag} from '../geometry';
import {resistorWidth} from '../flow';
import {Wire} from './Wire';
/** Animate `length` to stretch it. */
export const Resistor: React.FC<{length: number; start: number}> = ({length, start}) => <Wire d={toPath(zigzag(length, resistorWidth(length)))} start={start} duration={32} />;
