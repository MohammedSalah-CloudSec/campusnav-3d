import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import App from '../../src/app/App.tsx'
import { demoBuildings } from '../../src/data/demo-building'
import { findPlaces } from '../../src/domain/explore'

test('the shell starts with the labeled fictional 3D model and four levels', () => {
  const markup = renderToStaticMarkup(createElement(App))

  expect(markup).toContain('CampusNav 3D')
  expect(markup).toContain('Fictional 3D model')
  expect(markup).toContain('aria-label="Level 1" aria-pressed="true"')
  expect(markup).toContain('aria-label="Level 4"')
})

test('demo search combines room codes, category and level filters', () => {
  const { places } = demoBuildings.atlas
  expect(findPlaces(places, ' d201 LAB ', 'Lab', 2).map((place) => place.id)).toEqual(['atlas-201'])
  expect(findPlaces(places, 'd201', 'Classroom', 'all')).toEqual([])
  expect(findPlaces(places, 'd201', 'All', 3)).toEqual([])
})
