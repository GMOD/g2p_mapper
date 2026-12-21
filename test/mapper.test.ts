import { test, expect } from 'vitest'
import {
  genomeToTranscriptSeqMapping,
  getCodonRange,
  getCodonRanges,
  proteinRangeToGenome,
} from '../src/index.ts'

const codonTable: Record<string, string> = {
  TTT: 'F',
  TTC: 'F',
  TTA: 'L',
  TTG: 'L',
  TCT: 'S',
  TCC: 'S',
  TCA: 'S',
  TCG: 'S',
  TAT: 'Y',
  TAC: 'Y',
  TAA: '*',
  TAG: '*',
  TGT: 'C',
  TGC: 'C',
  TGA: '*',
  TGG: 'W',
  CTT: 'L',
  CTC: 'L',
  CTA: 'L',
  CTG: 'L',
  CCT: 'P',
  CCC: 'P',
  CCA: 'P',
  CCG: 'P',
  CAT: 'H',
  CAC: 'H',
  CAA: 'Q',
  CAG: 'Q',
  CGT: 'R',
  CGC: 'R',
  CGA: 'R',
  CGG: 'R',
  ATT: 'I',
  ATC: 'I',
  ATA: 'I',
  ATG: 'M',
  ACT: 'T',
  ACC: 'T',
  ACA: 'T',
  ACG: 'T',
  AAT: 'N',
  AAC: 'N',
  AAA: 'K',
  AAG: 'K',
  AGT: 'S',
  AGC: 'S',
  AGA: 'R',
  AGG: 'R',
  GTT: 'V',
  GTC: 'V',
  GTA: 'V',
  GTG: 'V',
  GCT: 'A',
  GCC: 'A',
  GCA: 'A',
  GCG: 'A',
  GAT: 'D',
  GAC: 'D',
  GAA: 'E',
  GAG: 'E',
  GGT: 'G',
  GGC: 'G',
  GGA: 'G',
  GGG: 'G',
}

function reverseComplement(seq: string) {
  const comp: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' }
  return seq
    .split('')
    .reverse()
    .map(b => comp[b])
    .join('')
}

function translate(dna: string) {
  let protein = ''
  for (let i = 0; i < dna.length - 2; i += 3) {
    const codon = dna.slice(i, i + 3)
    protein += codonTable[codon] ?? 'X'
  }
  return protein
}

test('forward strand translation verification', () => {
  // DNA: ATG GCT = Met-Ala = "MA"
  // Positions 0-5 in genomic coords (using 0-based)
  //
  //   genome pos:  0   1   2   3   4   5
  //   nucleotide:  A   T   G   G   C   T
  //   protein pos: 0   0   0   1   1   1
  //   amino acid:  M   M   M   A   A   A
  //
  const dna = 'ATGGCT'
  const expectedProtein = 'MA'
  expect(translate(dna)).toBe(expectedProtein)

  const ret = genomeToTranscriptSeqMapping({
    type: 'mRNA',
    id: 'test-fwd',
    start: 0,
    end: 6,
    strand: 1,
    phase: 0,
    refName: 'chr1',
    subfeatures: [
      {
        type: 'CDS',
        start: 0,
        end: 6,
        id: 'cds1',
        phase: 0,
        strand: 1,
        refName: 'chr1',
      },
    ],
  })

  // g2p: genome position -> protein position
  expect(ret.g2p[0]).toBe(0) // A -> M
  expect(ret.g2p[1]).toBe(0) // T -> M
  expect(ret.g2p[2]).toBe(0) // G -> M
  expect(ret.g2p[3]).toBe(1) // G -> A
  expect(ret.g2p[4]).toBe(1) // C -> A
  expect(ret.g2p[5]).toBe(1) // T -> A

  // p2g: protein position -> first genome position of codon
  expect(ret.p2g[0]).toBe(0) // M codon starts at 0
  expect(ret.p2g[1]).toBe(3) // A codon starts at 3
})

test('reverse strand translation verification', () => {
  // For reverse strand, transcription reads the reverse complement
  //
  // Genomic (+ strand): 5'-A  G  C  C  A  T-3'  positions 0-5
  // Template (- strand): 3'-T  C  G  G  T  A-5'
  // mRNA (transcript):   5'-A  T  G  G  C  T-3' = ATG GCT = "MA"
  //
  // Transcription order (genomic positions): 5, 4, 3, 2, 1, 0
  //
  //   genome pos:      5   4   3   2   1   0
  //   genomic base:    T   A   C   C   G   A
  //   complement:      A   T   G   G   C   T
  //   transcript pos:  0   1   2   3   4   5
  //   protein pos:     0   0   0   1   1   1
  //   amino acid:      M   M   M   A   A   A
  //
  const genomicSeq = 'AGCCAT'
  const transcriptSeq = reverseComplement(genomicSeq) // ATGGCT
  const expectedProtein = 'MA'
  expect(transcriptSeq).toBe('ATGGCT')
  expect(translate(transcriptSeq)).toBe(expectedProtein)

  const ret = genomeToTranscriptSeqMapping({
    type: 'mRNA',
    id: 'test-rev',
    start: 0,
    end: 6,
    strand: -1,
    phase: 0,
    refName: 'chr1',
    subfeatures: [
      {
        type: 'CDS',
        start: 0,
        end: 6,
        id: 'cds1',
        phase: 0,
        strand: -1,
        refName: 'chr1',
      },
    ],
  })

  // g2p: genome position -> protein position
  // Transcription goes 5->4->3->2->1->0
  expect(ret.g2p[5]).toBe(0) // T (comp=A) -> M
  expect(ret.g2p[4]).toBe(0) // A (comp=T) -> M
  expect(ret.g2p[3]).toBe(0) // C (comp=G) -> M
  expect(ret.g2p[2]).toBe(1) // C (comp=G) -> A
  expect(ret.g2p[1]).toBe(1) // G (comp=C) -> A
  expect(ret.g2p[0]).toBe(1) // A (comp=T) -> A

  // p2g: protein position -> first genome position of codon (in transcription order)
  expect(ret.p2g[0]).toBe(5) // M codon starts at genomic 5 (first in transcription)
  expect(ret.p2g[1]).toBe(2) // A codon starts at genomic 2
})

test('basic', () => {
  const ret = genomeToTranscriptSeqMapping({
    type: 'mRNA',
    id: 'hello',
    start: 100,
    end: 200,
    strand: 1,
    phase: 0,
    refName: 'chr1',
    subfeatures: [
      {
        type: 'CDS',
        start: 100,
        end: 200,
        id: 'hello1',
        phase: 0,
        strand: 1,
        refName: 'chr1',
      },
    ],
  })
  expect(ret).toMatchSnapshot()
})

test('reverse strand gene with duplicate CDS features', () => {
  // This test case has duplicate CDS features (which can occur in GFF3 files)
  // and tests that:
  // 1. Duplicates are handled correctly (not processed twice)
  // 2. Boundary positions are included correctly
  const ret = genomeToTranscriptSeqMapping({
    type: 'mRNA',
    id: 'rna-XM_034563908.1',
    start: 438289,
    end: 440094,
    strand: -1,
    phase: 0,
    refName: 'NC_036159.2',
    subfeatures: [
      // First set of CDS features
      {
        type: 'CDS',
        id: 'cds-XP_034419714.1',
        start: 438289,
        end: 438320,
        strand: -1,
        phase: 1,
        refName: 'NC_036159.2',
      },
      {
        type: 'CDS',
        id: 'cds-XP_034419714.1',
        start: 438638,
        end: 438672,
        strand: -1,
        phase: 2,
        refName: 'NC_036159.2',
      },
      {
        type: 'CDS',
        id: 'cds-XP_034419714.1',
        start: 439388,
        end: 439439,
        strand: -1,
        phase: 2,
        refName: 'NC_036159.2',
      },
      {
        type: 'CDS',
        id: 'cds-XP_034419714.1',
        start: 439581,
        end: 439691,
        strand: -1,
        phase: 1,
        refName: 'NC_036159.2',
      },
      {
        type: 'CDS',
        id: 'cds-XP_034419714.1',
        start: 439839,
        end: 439935,
        strand: -1,
        phase: 1,
        refName: 'NC_036159.2',
      },
      {
        type: 'CDS',
        id: 'cds-XP_034419714.1',
        start: 440062,
        end: 440094,
        strand: -1,
        phase: 0,
        refName: 'NC_036159.2',
      },
      // Exon (should be ignored)
      {
        type: 'exon',
        id: 'exon-XM_034563908.1-6',
        start: 438289,
        end: 438320,
        strand: -1,
        phase: 0,
        refName: 'NC_036159.2',
      },
      // Duplicate CDS features (should be deduplicated)
      {
        type: 'CDS',
        id: 'cds-XP_034419714.1',
        start: 438289,
        end: 438320,
        strand: -1,
        phase: 1,
        refName: 'NC_036159.2',
      },
      {
        type: 'CDS',
        id: 'cds-XP_034419714.1',
        start: 438638,
        end: 438672,
        strand: -1,
        phase: 2,
        refName: 'NC_036159.2',
      },
      {
        type: 'CDS',
        id: 'cds-XP_034419714.1',
        start: 439388,
        end: 439439,
        strand: -1,
        phase: 2,
        refName: 'NC_036159.2',
      },
      {
        type: 'CDS',
        id: 'cds-XP_034419714.1',
        start: 439581,
        end: 439691,
        strand: -1,
        phase: 1,
        refName: 'NC_036159.2',
      },
      {
        type: 'CDS',
        id: 'cds-XP_034419714.1',
        start: 439839,
        end: 439935,
        strand: -1,
        phase: 1,
        refName: 'NC_036159.2',
      },
      {
        type: 'CDS',
        id: 'cds-XP_034419714.1',
        start: 440062,
        end: 440094,
        strand: -1,
        phase: 0,
        refName: 'NC_036159.2',
      },
    ],
  })

  // For reverse strand, the first CDS in transcription order is at the highest genomic position
  // The last CDS (440062-440094) should map to the start of the protein (position 0)
  // Position 440093 (end-1) should map to protein position 0 (first codon starts here)
  expect(ret.g2p[440093]).toBe(0)

  // The first position (438289) should also be included
  // expect(ret.g2p[438289]).toBeDefined()

  // Check that we're not seeing protein position 10 at the end position
  // (which would indicate duplicates were processed)
  expect(ret.g2p[440093]).not.toBe(10)

  expect(ret).toMatchSnapshot()
})

test('getCodonRange for forward strand', () => {
  // For forward strand gene at positions 0-5 (ATG GCT = MA)
  // p2g[0] = 0 (M codon starts at 0)
  // p2g[1] = 3 (A codon starts at 3)
  const ret = genomeToTranscriptSeqMapping({
    type: 'mRNA',
    id: 'test-fwd',
    start: 0,
    end: 6,
    strand: 1,
    phase: 0,
    refName: 'chr1',
    subfeatures: [
      {
        type: 'CDS',
        start: 0,
        end: 6,
        id: 'cds1',
        phase: 0,
        strand: 1,
        refName: 'chr1',
      },
    ],
  })

  // M codon at protein position 0 should span [0, 3)
  const range0 = getCodonRange(ret.p2g, 0, ret.strand)
  expect(range0).toEqual([0, 3])

  // A codon at protein position 1 should span [3, 6)
  const range1 = getCodonRange(ret.p2g, 1, ret.strand)
  expect(range1).toEqual([3, 6])

  // Non-existent protein position should return undefined
  const range2 = getCodonRange(ret.p2g, 99, ret.strand)
  expect(range2).toBeUndefined()
})

test('returns empty maps when feature has no subfeatures', () => {
  const ret = genomeToTranscriptSeqMapping({
    refName: 'chr1',
    start: 0,
    end: 100,
    strand: 1,
  })
  expect(ret.g2p).toEqual({})
  expect(ret.p2g).toEqual({})
  expect(ret.refName).toBe('chr1')
  expect(ret.strand).toBe(1)
})

test('returns empty maps when subfeatures contain no CDS', () => {
  const ret = genomeToTranscriptSeqMapping({
    refName: 'chr1',
    start: 0,
    end: 100,
    strand: 1,
    subfeatures: [
      { refName: 'chr1', start: 0, end: 100, type: 'exon', strand: 1 },
    ],
  })
  expect(ret.g2p).toEqual({})
  expect(ret.p2g).toEqual({})
})

test('throws on invalid strand', () => {
  expect(() =>
    genomeToTranscriptSeqMapping({
      refName: 'chr1',
      start: 0,
      end: 10,
      strand: 0,
    }),
  ).toThrow(/Invalid strand/)
  expect(() =>
    genomeToTranscriptSeqMapping({ refName: 'chr1', start: 0, end: 10 }),
  ).toThrow(/Invalid strand/)
})

test('throws on missing refName', () => {
  expect(() =>
    genomeToTranscriptSeqMapping({
      refName: '',
      start: 0,
      end: 10,
      strand: 1,
    }),
  ).toThrow(/refName is required/)
})

test('forward strand multi-exon CDS skips intronic positions', () => {
  // CDS in two segments: [0,3) and [10,13). Each codon stays within one exon.
  const ret = genomeToTranscriptSeqMapping({
    refName: 'chr1',
    start: 0,
    end: 13,
    strand: 1,
    subfeatures: [
      { refName: 'chr1', start: 0, end: 3, type: 'CDS', strand: 1, phase: 0 },
      {
        refName: 'chr1',
        start: 10,
        end: 13,
        type: 'CDS',
        strand: 1,
        phase: 0,
      },
    ],
  })
  expect(ret.g2p[0]).toBe(0)
  expect(ret.g2p[2]).toBe(0)
  expect(ret.g2p[10]).toBe(1)
  expect(ret.g2p[12]).toBe(1)
  expect(ret.p2g[0]).toBe(0)
  expect(ret.p2g[1]).toBe(10)
  expect(ret.g2p[5]).toBeUndefined()
})

const phase1 = {
  refName: 'chr1',
  start: 0,
  end: 7,
  strand: 1,
  subfeatures: [
    { refName: 'chr1', start: 0, end: 7, type: 'CDS', strand: 1, phase: 1 },
  ],
}

test('a counted partial first codon is protein position 0', () => {
  // Phase=1: first base of CDS is the last base of a codon begun upstream.
  const ret = genomeToTranscriptSeqMapping(phase1)
  expect(ret.g2p[0]).toBe(0)
  expect(ret.g2p[1]).toBe(1)
  expect(ret.g2p[3]).toBe(1)
  expect(ret.g2p[4]).toBe(2)
  expect(ret.p2g[0]).toBe(0)
  expect(ret.p2g[1]).toBe(1)
  expect(ret.p2g[2]).toBe(4)
})

test('a dropped partial first codon maps to no protein position', () => {
  const ret = genomeToTranscriptSeqMapping(phase1, { partialCodon: 'dropped' })
  expect(ret.g2p[0]).toBeUndefined()
  expect(ret.g2p[1]).toBe(0)
  expect(ret.g2p[3]).toBe(0)
  expect(ret.g2p[4]).toBe(1)
  expect(ret.p2g[0]).toBe(1)
  expect(ret.p2g[1]).toBe(4)
  expect(ret.p2gCodon[0]).toEqual([1, 2, 3])
})

test('each numbering reads the translation it names', () => {
  // the leading "G" completes a codon begun upstream: JBrowse translates
  // "&MA", gffread -y and an NCBI protein "MA"
  const seq = 'GATGGCC'
  for (const strand of [1, -1] as const) {
    const genome = strand === 1 ? seq : reverseComplement(seq)
    const feature = {
      ...phase1,
      strand,
      subfeatures: [
        { refName: 'chr1', start: 0, end: 7, type: 'CDS', strand, phase: 1 },
      ],
    }
    const residues = (p2gCodon: Record<number, number[]>, ps: number[]) =>
      ps.map(
        p =>
          codonTable[
            p2gCodon[p]!.map(i =>
              strand === 1 ? genome[i] : reverseComplement(genome[i]!),
            ).join('')
          ],
      )
    const counted = genomeToTranscriptSeqMapping(feature).p2gCodon
    expect(counted[0]).toHaveLength(1)
    expect(residues(counted, [1, 2])).toEqual(['M', 'A'])
    const dropped = genomeToTranscriptSeqMapping(feature, {
      partialCodon: 'dropped',
    }).p2gCodon
    expect(residues(dropped, [0, 1])).toEqual(['M', 'A'])
  }
})

test('CDS with start >= end is filtered out', () => {
  const ret = genomeToTranscriptSeqMapping({
    refName: 'chr1',
    start: 0,
    end: 10,
    strand: 1,
    subfeatures: [
      { refName: 'chr1', start: 5, end: 5, type: 'CDS', strand: 1, phase: 0 },
      { refName: 'chr1', start: 7, end: 3, type: 'CDS', strand: 1, phase: 0 },
      { refName: 'chr1', start: 0, end: 3, type: 'CDS', strand: 1, phase: 0 },
    ],
  })
  expect(Object.keys(ret.g2p)).toEqual(['0', '1', '2'])
})

test('g2p and p2g are consistent: p2g[g2p[pos]] maps to a position with that protein value', () => {
  const ret = genomeToTranscriptSeqMapping({
    refName: 'chr1',
    start: 100,
    end: 200,
    strand: 1,
    subfeatures: [
      {
        refName: 'chr1',
        start: 100,
        end: 200,
        type: 'CDS',
        strand: 1,
        phase: 0,
      },
    ],
  })
  for (const [posStr, protein] of Object.entries(ret.g2p)) {
    const start = ret.p2g[protein]
    expect(start).toBeDefined()
    expect(ret.g2p[start!]).toBe(protein)
    expect(Number(posStr)).toBeGreaterThanOrEqual(start!)
    expect(Number(posStr)).toBeLessThan(start! + 3)
  }
})

test('getCodonRange for reverse strand', () => {
  // For reverse strand gene at positions 0-5
  // Transcription order: 5, 4, 3, 2, 1, 0
  // p2g[0] = 5 (M codon starts at genomic 5, first in transcription)
  // p2g[1] = 2 (A codon starts at genomic 2)
  const ret = genomeToTranscriptSeqMapping({
    type: 'mRNA',
    id: 'test-rev',
    start: 0,
    end: 6,
    strand: -1,
    phase: 0,
    refName: 'chr1',
    subfeatures: [
      {
        type: 'CDS',
        start: 0,
        end: 6,
        id: 'cds1',
        phase: 0,
        strand: -1,
        refName: 'chr1',
      },
    ],
  })

  // M codon at protein position 0:
  // p2g[0] = 5 (highest coord, first in transcription)
  // Codon covers genomic positions 5, 4, 3
  // 0-based half-open range: [3, 6)
  const range0 = getCodonRange(ret.p2g, 0, ret.strand)
  expect(range0).toEqual([3, 6])

  // A codon at protein position 1:
  // p2g[1] = 2 (highest coord of second codon)
  // Codon covers genomic positions 2, 1, 0
  // 0-based half-open range: [0, 3)
  const range1 = getCodonRange(ret.p2g, 1, ret.strand)
  expect(range1).toEqual([0, 3])

  // Non-existent protein position should return undefined
  const range2 = getCodonRange(ret.p2g, 99, ret.strand)
  expect(range2).toBeUndefined()
})

test('translation round-trip via p2gCodon matches direct translation across exon boundary', () => {
  // Multi-exon forward strand transcript: ATG|GCT|TGG split across two CDS
  // segments with an intron in between. Codon 1 (GCT) spans the boundary.
  //
  //   CDS segments:  [0, 4) and [10, 15)
  //   mRNA:          A T G G  C T T G G   -> ATG GCT TGG -> M A W
  const genomicSeq: Record<number, string> = {}
  for (const [i, ch] of 'ATGG'.split('').entries()) {
    genomicSeq[i] = ch
  }
  for (const [i, ch] of 'CTTGG'.split('').entries()) {
    genomicSeq[10 + i] = ch
  }

  const ret = genomeToTranscriptSeqMapping({
    refName: 'chr1',
    start: 0,
    end: 15,
    strand: 1,
    subfeatures: [
      { refName: 'chr1', start: 0, end: 4, type: 'CDS', strand: 1, phase: 0 },
      {
        refName: 'chr1',
        start: 10,
        end: 15,
        type: 'CDS',
        strand: 1,
        phase: 0,
      },
    ],
  })

  const proteinPositions = Object.keys(ret.p2gCodon)
    .map(Number)
    .sort((a, b) => a - b)
  const protein = proteinPositions
    .map(pp => {
      const codon = ret.p2gCodon[pp]!.map(g => genomicSeq[g]).join('')
      return codonTable[codon] ?? 'X'
    })
    .join('')

  expect(protein).toBe('MAW')
  expect(translate('ATGGCTTGG')).toBe('MAW')

  // p2gCodon for codon 1 (A) spans the intron: [3, 10, 11]
  expect(ret.p2gCodon[1]).toEqual([3, 10, 11])

  // getCodonRange (single-range API) gives a wrong range that includes
  // intronic positions — documented limitation.
  expect(getCodonRange(ret.p2g, 1, ret.strand)).toEqual([3, 6])

  // getCodonRanges correctly returns two contiguous runs.
  expect(getCodonRanges(ret.p2gCodon, 1)).toEqual([
    [3, 4],
    [10, 12],
  ])
})

test('getCodonRanges for forward strand single exon', () => {
  const ret = genomeToTranscriptSeqMapping({
    refName: 'chr1',
    start: 0,
    end: 6,
    strand: 1,
    subfeatures: [
      { refName: 'chr1', start: 0, end: 6, type: 'CDS', strand: 1, phase: 0 },
    ],
  })
  expect(getCodonRanges(ret.p2gCodon, 0)).toEqual([[0, 3]])
  expect(getCodonRanges(ret.p2gCodon, 1)).toEqual([[3, 6]])
  expect(getCodonRanges(ret.p2gCodon, 99)).toBeUndefined()
})

test('getCodonRanges for reverse strand single exon', () => {
  const ret = genomeToTranscriptSeqMapping({
    refName: 'chr1',
    start: 0,
    end: 6,
    strand: -1,
    subfeatures: [
      { refName: 'chr1', start: 0, end: 6, type: 'CDS', strand: -1, phase: 0 },
    ],
  })
  // Genomic positions for codon 0 (transcription order): [5, 4, 3]
  // Ascending: [3, 4, 5] -> merged: [3, 6)
  expect(getCodonRanges(ret.p2gCodon, 0)).toEqual([[3, 6]])
  expect(getCodonRanges(ret.p2gCodon, 1)).toEqual([[0, 3]])
})

test('getCodonRanges for reverse strand spanning exon boundary', () => {
  // Reverse strand transcript: CDS [0,2) and [10,14). Transcription order
  // (high -> low): 13, 12, 11, 10, 1, 0. Codon 0 = [13,12,11] -> [11,14).
  // Codon 1 = [10, 1, 0] -> split into [0,2) and [10,11).
  const ret = genomeToTranscriptSeqMapping({
    refName: 'chr1',
    start: 0,
    end: 14,
    strand: -1,
    subfeatures: [
      { refName: 'chr1', start: 0, end: 2, type: 'CDS', strand: -1, phase: 0 },
      {
        refName: 'chr1',
        start: 10,
        end: 14,
        type: 'CDS',
        strand: -1,
        phase: 0,
      },
    ],
  })
  expect(ret.p2gCodon[0]).toEqual([13, 12, 11])
  expect(ret.p2gCodon[1]).toEqual([10, 1, 0])
  expect(getCodonRanges(ret.p2gCodon, 0)).toEqual([[11, 14]])
  expect(getCodonRanges(ret.p2gCodon, 1)).toEqual([
    [0, 2],
    [10, 11],
  ])
})

function readmeTranscript(strand: 1 | -1) {
  return {
    refName: 'chr1',
    start: 99,
    end: 205,
    strand,
    type: 'mRNA',
    subfeatures: [
      {
        refName: 'chr1',
        start: 99,
        end: 103,
        type: 'CDS',
        phase: strand === 1 ? 0 : 1,
      },
      {
        refName: 'chr1',
        start: 200,
        end: 205,
        type: 'CDS',
        phase: strand === 1 ? 2 : 0,
      },
    ],
  }
}

test('README forward strand example', () => {
  const { g2p, p2g, p2gCodon } = genomeToTranscriptSeqMapping(
    readmeTranscript(1),
  )
  expect(g2p[200]).toBe(1)
  expect(g2p[150]).toBeUndefined()
  expect(p2g[1]).toBe(102)
  expect(p2gCodon[1]).toEqual([102, 200, 201])
  expect(getCodonRanges(p2gCodon, 1)).toEqual([
    [102, 103],
    [200, 202],
  ])
  expect(getCodonRanges(p2gCodon, 2)).toEqual([[202, 205]])
})

test('README reverse strand example', () => {
  const { g2p, p2g, p2gCodon } = genomeToTranscriptSeqMapping(
    readmeTranscript(-1),
  )
  expect(g2p[204]).toBe(0)
  expect(g2p[99]).toBe(2)
  expect(p2g[1]).toBe(201)
  expect(p2gCodon[1]).toEqual([201, 200, 102])
  expect(getCodonRanges(p2gCodon, 1)).toEqual([
    [102, 103],
    [200, 202],
  ])
})

test('a gene has no direct CDS children, so its maps are empty', () => {
  const transcript = readmeTranscript(1)
  const gene = {
    refName: 'chr1',
    start: 99,
    end: 205,
    strand: 1,
    type: 'gene',
    subfeatures: [transcript],
  }
  expect(genomeToTranscriptSeqMapping(gene).g2p).toEqual({})
  expect(genomeToTranscriptSeqMapping(transcript).g2p[200]).toBe(1)
})

test('proteinRangeToGenome gives a range per CDS part on either strand', () => {
  expect(proteinRangeToGenome(readmeTranscript(1), 1, 3)).toEqual([
    [102, 103],
    [200, 205],
  ])
  const reverse = readmeTranscript(-1)
  expect(proteinRangeToGenome(reverse, 0, 1)).toEqual([[202, 205]])
  expect(proteinRangeToGenome(reverse, 1, 2)).toEqual([
    [102, 103],
    [200, 202],
  ])
  for (const strand of [1, -1] as const) {
    const t = readmeTranscript(strand)
    const { p2gCodon } = genomeToTranscriptSeqMapping(t)
    expect(proteinRangeToGenome(t, 1, 2)).toEqual(getCodonRanges(p2gCodon, 1))
  }
})

test('proteinRangeToGenome stops at the CDS end', () => {
  const t = readmeTranscript(1)
  expect(proteinRangeToGenome(t, 2, 10)).toEqual([[202, 205]])
  expect(proteinRangeToGenome(t, 3, 10)).toEqual([])
})

test('proteinRangeToGenome counts the partial first codon like the maps', () => {
  expect(proteinRangeToGenome(phase1, 0, 1)).toEqual([[0, 1]])
  expect(proteinRangeToGenome(phase1, 1, 2)).toEqual([[1, 4]])
  expect(
    proteinRangeToGenome(phase1, 0, 1, { partialCodon: 'dropped' }),
  ).toEqual([[1, 4]])
  for (const partialCodon of ['counted', 'dropped'] as const) {
    const { p2gCodon } = genomeToTranscriptSeqMapping(phase1, { partialCodon })
    expect(proteinRangeToGenome(phase1, 1, 2, { partialCodon })).toEqual(
      getCodonRanges(p2gCodon, 1),
    )
  }
})

test('proteinRangeToGenome covers the same bases as p2gCodon', () => {
  // every layout of up to three CDS parts of length 0-4 with 1-base introns,
  // each phase, strand and numbering, and every range from -2 to past the end
  const lengths = [0, 1, 2, 3, 4]
  const layouts = lengths.flatMap(a =>
    lengths.flatMap(b => [[a], [a, b], ...lengths.map(c => [a, b, c])]),
  )
  for (const layout of layouts) {
    for (const phase of [0, 1, 2]) {
      for (const strand of [1, -1]) {
        let pos = 0
        const subfeatures = layout.map(length => {
          const part = { refName: 'c', start: pos, end: pos + length }
          pos += length + 1
          return { ...part, type: 'CDS', phase }
        })
        const t = { refName: 'c', start: 0, end: pos, strand, subfeatures }
        for (const partialCodon of ['counted', 'dropped'] as const) {
          const { p2gCodon } = genomeToTranscriptSeqMapping(t, { partialCodon })
          for (let from = -2; from < 6; from++) {
            for (let to = from; to < 7; to++) {
              const want: number[] = []
              for (let p = from; p < to; p++) {
                want.push(...(p2gCodon[p] ?? []))
              }
              const got = proteinRangeToGenome(t, from, to, {
                partialCodon,
              }).flatMap(([s, e]) =>
                Array.from({ length: e - s }, (_, i) => s + i),
              )
              expect(
                got,
                JSON.stringify({ t, partialCodon, from, to }),
              ).toEqual(want.sort((a, b) => a - b))
            }
          }
        }
      }
    }
  }
})
