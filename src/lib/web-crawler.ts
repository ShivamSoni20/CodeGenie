export class WebCrawler {
  private static readonly SMART_CONTRACT_EXAMPLES_URLS = [
    'https://github.com/OpenZeppelin/openzeppelin-contracts/tree/master/contracts/token/ERC20',
    'https://docs.soliditylang.org/en/latest/solidity-by-example.html',
    'https://solidity-by-example.org/',
  ];

  static async crawlContractExamples(contractType: string): Promise<string[]> {
    const examples: string[] = [];
    
    // Predefined examples based on contract type for reliable fallback
    const predefinedExamples = this.getPredefinedExamples(contractType);
    examples.push(...predefinedExamples);

    try {
      // Try to fetch additional examples from web
      const searchQueries = this.getSearchQueries(contractType);
      
      for (const query of searchQueries) {
        try {
          const searchResults = await this.searchSmartContracts(query);
          examples.push(...searchResults);
        } catch (error) {
          console.warn(`Failed to fetch examples for query "${query}":`, error);
        }
      }
    } catch (error) {
      console.warn('Web crawling failed, using predefined examples:', error);
    }

    return examples.slice(0, 3); // Limit to top 3 examples
  }

  private static getPredefinedExamples(contractType: string): string[] {
    const examples: Record<string, string[]> = {
      'Token Contract': [
        `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract SimpleToken {
    string public name = "SimpleToken";
    string public symbol = "STK";
    uint8 public decimals = 18;
    uint256 public totalSupply = 1000000 * 10**decimals;
    
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    
    constructor() {
        balanceOf[msg.sender] = totalSupply;
    }
    
    function transfer(address to, uint256 amount) public returns (bool) {
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }
}`
      ],
      'Escrow Contract': [
        `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract SimpleEscrow {
    address public buyer;
    address public seller;
    uint256 public amount;
    bool public buyerConfirmed;
    bool public sellerConfirmed;
    
    event EscrowCreated(address buyer, address seller, uint256 amount);
    event FundsReleased(address to, uint256 amount);
    
    constructor(address _seller) payable {
        buyer = msg.sender;
        seller = _seller;
        amount = msg.value;
        emit EscrowCreated(buyer, seller, amount);
    }
    
    function confirmReceived() public {
        require(msg.sender == buyer, "Only buyer can confirm");
        buyerConfirmed = true;
        if (sellerConfirmed) {
            releaseFunds();
        }
    }
    
    function releaseFunds() private {
        payable(seller).transfer(amount);
        emit FundsReleased(seller, amount);
    }
}`
      ],
      'Voting Contract': [
        `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract SimpleVoting {
    struct Proposal {
        string description;
        uint256 voteCount;
        uint256 deadline;
        bool executed;
    }
    
    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => mapping(address => bool)) public hasVoted;
    uint256 public proposalCount;
    
    event ProposalCreated(uint256 proposalId, string description);
    event Voted(uint256 proposalId, address voter);
    
    function createProposal(string memory description, uint256 votingPeriod) public {
        proposals[proposalCount] = Proposal({
            description: description,
            voteCount: 0,
            deadline: block.timestamp + votingPeriod,
            executed: false
        });
        emit ProposalCreated(proposalCount, description);
        proposalCount++;
    }
    
    function vote(uint256 proposalId) public {
        require(!hasVoted[proposalId][msg.sender], "Already voted");
        require(block.timestamp < proposals[proposalId].deadline, "Voting ended");
        
        hasVoted[proposalId][msg.sender] = true;
        proposals[proposalId].voteCount++;
        emit Voted(proposalId, msg.sender);
    }
}`
      ],
      'Staking Contract': [
        `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract SimpleStaking {
    struct Stake {
        uint256 amount;
        uint256 timestamp;
        uint256 rewardRate;
    }
    
    mapping(address => Stake) public stakes;
    uint256 public rewardRate = 5; // 5% APY
    
    event Staked(address staker, uint256 amount);
    event Withdrawn(address staker, uint256 amount, uint256 reward);
    
    function stake() public payable {
        require(msg.value > 0, "Must stake some amount");
        
        stakes[msg.sender] = Stake({
            amount: msg.value,
            timestamp: block.timestamp,
            rewardRate: rewardRate
        });
        
        emit Staked(msg.sender, msg.value);
    }
    
    function withdraw() public {
        Stake memory userStake = stakes[msg.sender];
        require(userStake.amount > 0, "No stake found");
        
        uint256 reward = calculateReward(msg.sender);
        uint256 total = userStake.amount + reward;
        
        delete stakes[msg.sender];
        payable(msg.sender).transfer(total);
        
        emit Withdrawn(msg.sender, userStake.amount, reward);
    }
    
    function calculateReward(address staker) public view returns (uint256) {
        Stake memory userStake = stakes[staker];
        uint256 timeStaked = block.timestamp - userStake.timestamp;
        return (userStake.amount * userStake.rewardRate * timeStaked) / (365 days * 100);
    }
}`
      ]
    };

    return examples[contractType] || [];
  }

  private static getSearchQueries(contractType: string): string[] {
    const queries: Record<string, string[]> = {
      'Token Contract': ['ERC20 token contract example', 'Solidity token contract'],
      'Escrow Contract': ['Solidity escrow contract example', 'Smart contract escrow'],
      'Voting Contract': ['Solidity voting contract', 'DAO voting smart contract'],
      'Staking Contract': ['Solidity staking contract', 'Token staking smart contract']
    };

    return queries[contractType] || [`${contractType} solidity example`];
  }

  private static async searchSmartContracts(query: string): Promise<string[]> {
    // Simulated search - in a real implementation, you might use a search API
    // or web scraping service. For now, return empty array as we have predefined examples
    return [];
  }
}