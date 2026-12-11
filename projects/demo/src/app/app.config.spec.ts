import { formatNumber } from '@angular/common';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { appConfig } from './app.config';

describe('appConfig', () => {
  it('should format values with the french locale', () => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
    expect(formatNumber(1234.5, TestBed.inject(LOCALE_ID))).toBe('1 234,5');
  });
});
