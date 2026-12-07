/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Subroutine } from './evaluator';

export interface FlowgorithmExample {
  title: string;
  description: string;
  subroutines: Subroutine[];
}

export const FLOW_EXAMPLES: FlowgorithmExample[] = [
  {
    title: '1. Basic Calculator (Starter)',
    description: 'A friendly starter template demonstrating variables declaration, assignment, arithmetic operators, and console output.',
    subroutines: [
      {
        name: 'Main',
        returnType: 'None',
        parameters: [],
        blocks: [
          {
            id: 'start-1',
            type: 'start'
          },
          {
            id: 'decl-1',
            type: 'declare',
            varName: 'numA',
            varType: 'Integer'
          },
          {
            id: 'decl-2',
            type: 'declare',
            varName: 'numB',
            varType: 'Integer'
          },
          {
            id: 'decl-3',
            type: 'declare',
            varName: 'sumResult',
            varType: 'Integer'
          },
          {
            id: 'assign-1',
            type: 'assign',
            varName: 'numA',
            expression: '12'
          },
          {
            id: 'assign-2',
            type: 'assign',
            varName: 'numB',
            expression: '30'
          },
          {
            id: 'assign-3',
            type: 'assign',
            varName: 'sumResult',
            expression: 'numA + numB * 2'
          },
          {
            id: 'out-1',
            type: 'output',
            expression: '"The starting numbers are numA = " & numA & " and numB = " & numB'
          },
          {
            id: 'out-2',
            type: 'output',
            expression: '"Calculated numA + numB * 2 = " & sumResult'
          },
          {
            id: 'end-1',
            type: 'end'
          }
        ]
      }
    ]
  },
  {
    title: '2. Max of Three Numbers',
    description: 'A classic computer science logic program that prompts the student for three inputs and calculates the largest value using nested If statements.',
    subroutines: [
      {
        name: 'Main',
        returnType: 'None',
        parameters: [],
        blocks: [
          {
            id: 'start-max',
            type: 'start'
          },
          {
            id: 'decl-a',
            type: 'declare',
            varName: 'a',
            varType: 'Integer'
          },
          {
            id: 'decl-b',
            type: 'declare',
            varName: 'b',
            varType: 'Integer'
          },
          {
            id: 'decl-c',
            type: 'declare',
            varName: 'c',
            varType: 'Integer'
          },
          {
            id: 'decl-max',
            type: 'declare',
            varName: 'largest',
            varType: 'Integer'
          },
          {
            id: 'inp-a',
            type: 'input',
            varName: 'a',
            prompt: 'Enter first number (a):'
          },
          {
            id: 'inp-b',
            type: 'input',
            varName: 'b',
            prompt: 'Enter second number (b):'
          },
          {
            id: 'inp-c',
            type: 'input',
            varName: 'c',
            prompt: 'Enter third number (c):'
          },
          {
            id: 'if-ab',
            type: 'if',
            condition: 'a > b',
            thenBlocks: [
              {
                id: 'if-ac',
                type: 'if',
                condition: 'a > c',
                thenBlocks: [
                  {
                    id: 'ass-max-a',
                    type: 'assign',
                    varName: 'largest',
                    expression: 'a'
                  }
                ],
                elseBlocks: [
                  {
                    id: 'ass-max-ca',
                    type: 'assign',
                    varName: 'largest',
                    expression: 'c'
                  }
                ]
              }
            ],
            elseBlocks: [
              {
                id: 'if-bc',
                type: 'if',
                condition: 'b > c',
                thenBlocks: [
                  {
                    id: 'ass-max-b',
                    type: 'assign',
                    varName: 'largest',
                    expression: 'b'
                  }
                ],
                elseBlocks: [
                  {
                    id: 'ass-max-cb',
                    type: 'assign',
                    varName: 'largest',
                    expression: 'c'
                  }
                ]
              }
            ]
          },
          {
            id: 'out-max',
            type: 'output',
            expression: '"The largest of the three numbers is: " & largest'
          },
          {
            id: 'end-max',
            type: 'end'
          }
        ]
      }
    ]
  },
  {
    title: '3. FizzBuzz (1 to 20 Loop)',
    description: 'An essential classroom programming loop demo. Iterates from 1 to 20, printing "Fizz" for multiples of 3, "Buzz" for 5, and "FizzBuzz" for both.',
    subroutines: [
      {
        name: 'Main',
        returnType: 'None',
        parameters: [],
        blocks: [
          {
            id: 'start-fb',
            type: 'start'
          },
          {
            id: 'decl-fb-i',
            type: 'declare',
            varName: 'i',
            varType: 'Integer'
          },
          {
            id: 'for-fb',
            type: 'for',
            forVar: 'i',
            forStart: '1',
            forEnd: '20',
            forStep: '1',
            forDirection: 'Increasing',
            bodyBlocks: [
              {
                id: 'if-fizzbuzz',
                type: 'if',
                condition: '(i mod 3 = 0) and (i mod 5 = 0)',
                thenBlocks: [
                  {
                    id: 'out-fb-both',
                    type: 'output',
                    expression: '"FizzBuzz"'
                  }
                ],
                elseBlocks: [
                  {
                    id: 'if-fizz',
                    type: 'if',
                    condition: 'i mod 3 = 0',
                    thenBlocks: [
                      {
                        id: 'out-fb-3',
                        type: 'output',
                        expression: '"Fizz"'
                      }
                    ],
                    elseBlocks: [
                      {
                        id: 'if-buzz',
                        type: 'if',
                        condition: 'i mod 5 = 0',
                        thenBlocks: [
                          {
                            id: 'out-fb-5',
                            type: 'output',
                            expression: '"Buzz"'
                          }
                        ],
                        elseBlocks: [
                          {
                            id: 'out-fb-num',
                            type: 'output',
                            expression: 'toString(i)'
                          }
                        ]
                      }
                    ]
                  }
                ]
              }
            ]
          },
          {
            id: 'end-fb',
            type: 'end'
          }
        ]
      }
    ]
  },
  {
    title: '4. Subroutine Call (Double Value)',
    description: 'Demonstrates modular programming. Calls a custom subroutine "doubleValue" with a parameter, which returns twice the input value.',
    subroutines: [
      {
        name: 'Main',
        returnType: 'None',
        parameters: [],
        blocks: [
          {
            id: 'start-sub-main',
            type: 'start'
          },
          {
            id: 'decl-input',
            type: 'declare',
            varName: 'userNum',
            varType: 'Integer'
          },
          {
            id: 'decl-output',
            type: 'declare',
            varName: 'doubledResult',
            varType: 'Integer'
          },
          {
            id: 'inp-val',
            type: 'input',
            varName: 'userNum',
            prompt: 'Enter a number to double:'
          },
          {
            id: 'assign-call',
            type: 'assign',
            varName: 'doubledResult',
            expression: 'doubleValue(userNum)'
          },
          {
            id: 'out-call-res',
            type: 'output',
            expression: '"Twice your number is: " & doubledResult'
          },
          {
            id: 'end-sub-main',
            type: 'end'
          }
        ]
      },
      {
        name: 'doubleValue',
        returnType: 'Integer',
        returnVariable: 'res',
        parameters: [
          {
            name: 'x',
            type: 'Integer'
          }
        ],
        blocks: [
          {
            id: 'start-double',
            type: 'start'
          },
          {
            id: 'decl-res',
            type: 'declare',
            varName: 'res',
            varType: 'Integer'
          },
          {
            id: 'ass-res',
            type: 'assign',
            varName: 'res',
            expression: 'x * 2'
          },
          {
            id: 'end-double',
            type: 'end'
          }
        ]
      }
    ]
  }
];
