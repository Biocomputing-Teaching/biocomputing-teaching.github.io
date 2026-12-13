// Question bank for the CBBL self-assessment.
//
// Each question is an object with:
//   block       : topic block (used to build the per-block profile)
//   type        : "choice" (multiple choice) or "blank" (fill in the blank)
//   prompt      : question text (HTML allowed)
//   code        : (optional) code snippet shown under the prompt
//   options     : ("choice") answers; "I don't know" is appended automatically.
//                 Options are shuffled on every page load, so never refer to them by position.
//   codeOptions : (optional) true if the options are code (monospaced font)
//   answer      : ("choice") index of the correct option in `options` (0-based)
//   accepted    : ("blank") valid answers; compared ignoring case, accents and extra spaces
//   hint        : ("blank") placeholder text inside the box
//   explanation : feedback shown after checking
//   link        : (optional) {text, url} for further reading
//
// Questions are deliberately basic. Their purpose is to tell apart students who have a working
// knowledge of each topic from those who do not, so distractors should be plausible mistakes.
// To add or change questions, edit this list only.

const SHELL = { text: "The Unix Shell (Software Carpentry)", url: "https://swcarpentry.github.io/shell-novice/" };

window.QUESTIONS = [
  // ---------------------------------------------------------------- Python
  {
    block: "Python",
    type: "choice",
    codeOptions: true,
    prompt: "You read <code>DNA.txt</code> line by line. Which condition selects the lines that contain <code>ACGT</code> and <em>end</em> with 3 digits?",
    code: "import re\nwith open(\"DNA.txt\") as f:\n    for line in f:\n        if ________:\n            print(line, end=\"\")",
    options: [
      "\"ACGT\" in line and re.search(r\"\\d{3}$\", line.rstrip(\"\\n\"))",
      "\"ACGT\" in line and line[-3:].isdigit()",
      "line.startswith(\"ACGT\") and line.rstrip()[-3:].isdigit()",
      "re.match(r\"ACGT.*\\d{3}\", line)"
    ],
    answer: 0,
    explanation: "Each line you read ends with the newline character <code>\\n</code>, so <code>line[-3:]</code> includes it and is never all digits: strip it first. <code>startswith</code> requires ACGT at the beginning, and <code>re.match</code> anchors the search at the start of the line without checking that the digits are at the end.",
    link: { text: "Python re module", url: "https://docs.python.org/3/library/re.html" }
  },
  {
    block: "Python",
    type: "choice",
    codeOptions: true,
    prompt: "You want to count how many times each 3-digit code appears. What does this code print?",
    code: "counts = {}\nfor c in [\"101\", \"202\", \"101\"]:\n    counts[c] = counts.get(c, 0) + 1\nprint(counts)",
    options: [
      "{'101': 2, '202': 1}",
      "['101', '202', '101']",
      "{'101': 1, '202': 1}",
      "{'101': 1, '202': 1, '101': 1}"
    ],
    answer: 0,
    explanation: "A dictionary maps keys to values, and each key appears only once. <code>get(c, 0)</code> returns 0 when the key does not exist yet, which avoids a <code>KeyError</code>. Note that a list (<code>[...]</code>) and a dictionary (<code>{...}</code>) are different data structures.",
    link: { text: "Dictionaries in Python", url: "https://docs.python.org/3/tutorial/datastructures.html#dictionaries" }
  },
  {
    block: "Python",
    type: "choice",
    codeOptions: true,
    prompt: "You want to write the selected lines to a new file, <code>out.txt</code>, overwriting it if it already exists and making sure it is closed properly. What do you use?",
    options: [
      "with open(\"out.txt\", \"w\") as out:\n    out.write(line)",
      "out = open(\"out.txt\", \"r\")\nout.write(line)",
      "with open(\"out.txt\", \"a\") as out:\n    out.write(line)",
      "print(line) > \"out.txt\""
    ],
    answer: 0,
    explanation: "Mode <code>\"w\"</code> creates or overwrites the file, and the <code>with</code> block closes it automatically. <code>\"r\"</code> is read-only, and <code>\"a\"</code> appends to the existing content. The <code>&gt;</code> redirection belongs to the shell, not to Python.",
    link: { text: "Reading and writing files", url: "https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files" }
  },
  {
    block: "Python",
    type: "blank",
    prompt: "What exactly does this code print? (type the output only)",
    code: "seq = \"ATGCGTA\"\nprint(seq[2:5])",
    hint: "e.g. ATG",
    accepted: ["GCG", "'GCG'", "\"GCG\""],
    explanation: "Indices start at 0 and the upper bound is excluded: <code>seq[2:5]</code> takes positions 2, 3 and 4, that is, G, C and G.",
    link: { text: "Strings and slicing", url: "https://docs.python.org/3/tutorial/introduction.html#text" }
  },
  {
    block: "Python",
    type: "choice",
    prompt: "You have a pandas <code>DataFrame</code>, <code>df</code>, with columns <code>gene</code> and <code>length</code>. What does this expression return?",
    code: "df[df[\"length\"] > 1000][\"gene\"]",
    options: [
      "The names of the genes longer than 1000",
      "A boolean saying whether any gene is longer than 1000",
      "The first 1000 rows of the gene column",
      "The mean length of the genes"
    ],
    answer: 0,
    explanation: "<code>df[\"length\"] > 1000</code> builds a boolean mask, and <code>df[mask]</code> keeps the rows where it is true. Then <code>[\"gene\"]</code> selects that column.",
    link: { text: "Boolean indexing in pandas", url: "https://pandas.pydata.org/docs/user_guide/indexing.html#boolean-indexing" }
  },

  // ---------------------------------------------------------------- SQL
  {
    block: "SQL and databases",
    type: "choice",
    codeOptions: true,
    prompt: "You need to store cars sold at different stores by different salespeople. Which table design is the most appropriate?",
    options: [
      "stores(id, name, city)\nsalespeople(id, name, store_id)\ncars(id, make, model, year)\nsales(id, car_id, salesperson_id, store_id, sale_date, price)",
      "sales(store_name, salesperson_name, car_make, car_model, sale_date, price)",
      "One table per store: sales_store1, sales_store2, ...",
      "stores(id, name, list_of_sales_as_text)"
    ],
    answer: 0,
    explanation: "A normalised design keeps each entity (stores, salespeople, cars) in its own table and links the sales to them through foreign keys. This avoids duplicated data and inconsistencies (e.g. the same salesperson spelled in two different ways).",
    link: { text: "Database normalisation", url: "https://en.wikipedia.org/wiki/Database_normalization" }
  },
  {
    block: "SQL and databases",
    type: "blank",
    prompt: "Using the design above, you want the number of sales made by the salesperson «Paul» <em>at each store</em> between two dates. Which clause is missing at the end? (write it with the column)",
    code: "SELECT st.name, COUNT(*) AS n_sales\nFROM sales s\nJOIN salespeople p ON s.salesperson_id = p.id\nJOIN stores st     ON s.store_id = st.id\nWHERE p.name = 'Paul'\n  AND s.sale_date BETWEEN '2025-01-01' AND '2025-06-30'\n________ ;",
    hint: "e.g. ORDER BY ...",
    accepted: ["GROUP BY st.name", "GROUP BY name", "GROUP BY st.id, st.name", "GROUP BY st.name, st.id", "GROUP BY 1", "GROUP BY st.id"],
    explanation: "<code>GROUP BY st.name</code> groups the rows by store, and <code>COUNT(*)</code> counts the sales in each group. Without grouping, a query that mixes a plain column with an aggregate function is either invalid or returns a single row.",
    link: { text: "GROUP BY (SQLite)", url: "https://www.sqlite.org/lang_select.html#resultset" }
  },
  {
    block: "SQL and databases",
    type: "choice",
    codeOptions: true,
    prompt: "You want to list <em>all</em> stores, including those with no sales, together with the number of sales of each one. Which JOIN do you need between <code>stores</code> (on the left) and <code>sales</code>?",
    options: ["LEFT JOIN", "INNER JOIN", "CROSS JOIN", "None: WHERE is enough"],
    answer: 0,
    explanation: "<code>LEFT JOIN</code> keeps every row of the left table even when there is no match (the right-hand columns become NULL). <code>INNER JOIN</code> would drop the stores without sales.",
    link: { text: "JOIN types", url: "https://www.sqlite.org/lang_select.html#from_clause" }
  },

  // ---------------------------------------------------------------- Shell
  {
    block: "Unix shell",
    type: "blank",
    prompt: "You want a file to be readable by everyone, executable only by its owner and the owner's group, and writable only by the owner. Complete the command <code>chmod ___ file</code> in octal notation.",
    hint: "three digits",
    accepted: ["754", "0754", "chmod 754 file", "chmod 754"],
    explanation: "Owner rwx = 4+2+1 = <b>7</b>; group r-x = 4+1 = <b>5</b>; others r-- = <b>4</b>. You can also write <code>chmod u=rwx,g=rx,o=r file</code>.",
    link: SHELL
  },
  {
    block: "Unix shell",
    type: "choice",
    codeOptions: true,
    prompt: "Which sequence creates the directory <code>data/raw</code>, makes a full copy of it in <code>backup</code>, and then removes <code>data</code> with everything inside?",
    options: [
      "mkdir -p data/raw\ncp -r data backup\nrm -r data",
      "mkdir data/raw\ncp data backup\nrmdir data",
      "touch data/raw\nmv data backup\nrm data",
      "mkdir -p data/raw\ncp -r data backup\nrmdir data"
    ],
    answer: 0,
    explanation: "<code>mkdir -p</code> also creates the intermediate directories. Copying a directory needs <code>cp -r</code> (recursive). <code>rmdir</code> only removes empty directories; to delete one with its content you need <code>rm -r</code> (careful: it cannot be undone).",
    link: SHELL
  },
  {
    block: "Unix shell",
    type: "choice",
    codeOptions: true,
    prompt: "You want to move into the directory <code>project</code>, save a listing of its contents to the file <code>contents.txt</code>, and run the script <code>script.sh</code> that lives there. Which option is correct?",
    options: [
      "cd project\nls > contents.txt\nbash script.sh",
      "cd project\nls | contents.txt\nscript.sh",
      "cd project\nls > contents.txt\nsource script",
      "cd project\ncat ls > contents.txt\n./script"
    ],
    answer: 0,
    explanation: "<code>&gt;</code> redirects the output to a file (<code>|</code> sends it to another command). To run a script in the current directory use <code>bash script.sh</code>, or <code>./script.sh</code> if it is executable. Without <code>./</code> the shell looks for it in your <code>PATH</code> and does not find it.",
    link: SHELL
  },
  {
    block: "Unix shell",
    type: "choice",
    codeOptions: true,
    prompt: "In a single command, you want to find all <code>.txt</code> files in the current directory and all its subdirectories whose name contains <code>CNAG</code>, and copy them to <code>/home/text_files</code>. Which option does it?",
    options: [
      "find . -type f -name \"*CNAG*.txt\" -exec cp {} /home/text_files/ \\;",
      "cp */*CNAG*.txt /home/text_files/",
      "grep -rl CNAG --include=\"*.txt\" . | cp /home/text_files/",
      "ls -R | grep CNAG > /home/text_files"
    ],
    answer: 0,
    explanation: "<code>find</code> walks the tree recursively, <code>-name</code> filters by name, and <code>-exec ... {} \\;</code> runs the copy for each file found. <code>*/</code> only goes one level down, and <code>grep</code> searches the file <em>content</em>, not the name. Besides, <code>cp</code> does not read file names from standard input.",
    link: SHELL
  },
  {
    block: "Unix shell",
    type: "choice",
    prompt: "What does this command output?",
    code: "grep ACGT DNA.txt | wc -l",
    options: [
      "The number of lines in DNA.txt that contain ACGT",
      "The total number of times ACGT appears in the file",
      "The lines that contain ACGT, numbered",
      "The number of letters in each line containing ACGT"
    ],
    answer: 0,
    explanation: "<code>grep</code> outputs the matching <em>lines</em>, and <code>wc -l</code> counts them. A line containing ACGT twice is counted once. It is equivalent to <code>grep -c ACGT DNA.txt</code>.",
    link: SHELL
  },
  {
    block: "Unix shell",
    type: "choice",
    prompt: "You have a tab-separated file, <code>data.tsv</code>. What do you get from this pipeline?",
    code: "cut -f2 data.tsv | sort | uniq -c | sort -nr | head -5",
    options: [
      "The 5 most frequent values of the second column, with their counts",
      "The first 5 rows sorted by the second column",
      "The last 5 lines of the file without duplicates",
      "The sum of the 5 largest values in column 2"
    ],
    answer: 0,
    explanation: "<code>cut -f2</code> extracts column 2; <code>sort | uniq -c</code> counts repeated values (<code>uniq</code> only merges consecutive lines, which is why you sort first); <code>sort -nr</code> sorts by count from highest to lowest, and <code>head -5</code> shows the top 5.",
    link: SHELL
  },
  {
    block: "Unix shell",
    type: "choice",
    codeOptions: true,
    prompt: "Which of these lines matches the regular expression in <code>grep -E '^ACG[TU]+[0-9]{3}$'</code>?",
    options: ["ACGTTT123", "xACGT123", "ACGTTT12", "ACGU1234"],
    answer: 0,
    explanation: "<code>^</code> and <code>$</code> anchor the expression to the start and end of the line; <code>[TU]+</code> means one or more T or U, and <code>[0-9]{3}</code> means exactly three digits. «xACGT123» does not start with ACG, «ACGTTT12» has only two digits and «ACGU1234» has four.",
    link: { text: "Regular expressions (GNU grep)", url: "https://www.gnu.org/software/grep/manual/grep.html#Regular-Expressions" }
  },

  // ---------------------------------------------------------------- Remote computing (HPC)
  {
    block: "Remote computing (HPC)",
    type: "choice",
    codeOptions: true,
    prompt: "You want to copy the local file <code>results.csv</code> to the folder <code>~/data/</code> on a remote cluster where your username is <code>student</code>. Which command do you use?",
    options: [
      "scp results.csv student@cluster:~/data/",
      "cp results.csv student@cluster:~/data/",
      "ssh results.csv student@cluster:~/data/",
      "scp student@cluster:~/data/ results.csv"
    ],
    answer: 0,
    explanation: "<code>scp source destination</code> copies files over SSH. If you put <code>student@cluster:~/data/</code> first and <code>results.csv</code> second, the order is reversed and the copy goes from the cluster to your machine. <code>ssh</code> opens a remote session; it does not copy files.",
    link: { text: "Introduction to HPC (HPC Carpentry)", url: "https://carpentries-incubator.github.io/hpc-intro/" }
  },
  {
    block: "Remote computing (HPC)",
    type: "choice",
    prompt: "You launch a long calculation with the command below. What does <code>2&gt;&amp;1</code> do?",
    code: "nohup python run.py > log.txt 2>&1 &",
    options: [
      "It sends the errors (stderr) to the same place as standard output, i.e. to log.txt",
      "It runs the program twice",
      "It saves the output to a file called 1",
      "It runs the process in the background"
    ],
    answer: 0,
    explanation: "File descriptor 1 is stdout and 2 is stderr; <code>2&gt;&amp;1</code> redirects 2 to wherever 1 points. The trailing <code>&amp;</code> is what sends the process to the background, and <code>nohup</code> keeps it running after you log out.",
    link: SHELL
  },

  // ---------------------------------------------------------------- Git and GitHub
  {
    block: "Git and GitHub",
    type: "choice",
    codeOptions: true,
    prompt: "You have modified <code>analysis.py</code> in a git repository and want to save the change and upload it to GitHub. What is the usual sequence?",
    options: [
      "git add analysis.py\ngit commit -m \"Fix the filter\"\ngit push",
      "git push analysis.py\ngit commit",
      "git commit analysis.py\ngit pull",
      "git save analysis.py\ngit upload"
    ],
    answer: 0,
    explanation: "<code>add</code> stages the change, <code>commit</code> records it in the local history with a message, and <code>push</code> sends it to the remote repository. <code>pull</code> does the opposite: it brings remote changes into your local copy.",
    link: { text: "Pro Git (free book)", url: "https://git-scm.com/book/en/v2" }
  },
  {
    block: "Git and GitHub",
    type: "choice",
    prompt: "You want to propose an improvement to a public GitHub repository where you have no write access. What is the usual workflow?",
    options: [
      "Fork it, create a branch, commit there, push to your fork and open a pull request",
      "Clone the repository, make the changes and git push directly to the original repository",
      "Download the ZIP, make the changes and open an issue with the ZIP attached",
      "Open an issue and wait to be added as a collaborator, since without write access you cannot propose changes"
    ],
    answer: 0,
    explanation: "A <em>fork</em> is a copy of the repository in your own account, where you can write. A <em>pull request</em> asks the maintainers to review and merge your changes. Working on your own branch rather than on <code>main</code> makes the review easier. Inside the group, where you have write access, the workflow is the same without the fork.",
    link: { text: "Contributing to a project (GitHub Docs)", url: "https://docs.github.com/en/get-started/exploring-projects-on-github/contributing-to-a-project" }
  },
  {
    block: "Git and GitHub",
    type: "choice",
    prompt: "When you run <code>git push</code>, you get this message. What should you do?",
    code: " ! [rejected]        main -> main (fetch first)\nerror: failed to push some refs to 'github.com:group/project.git'\nhint: Updates were rejected because the remote contains work that you do not have locally.",
    options: [
      "Run git pull to integrate the remote changes, resolve any conflicts and git push again",
      "Run git push --force, because your changes are the right ones",
      "Delete the local folder and clone the repository again",
      "Run git commit --amend and git push again"
    ],
    answer: 0,
    explanation: "Someone has pushed commits that you do not have. You must first integrate them (<code>git pull</code>, which is a <code>fetch</code> plus a <code>merge</code> or <code>rebase</code>) and then push yours. <code>--force</code> would erase other people's work from the remote. Cloning again would lose any local changes you have not pushed.",
    link: { text: "Pro Git: working with remotes", url: "https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes" }
  },
  {
    block: "Git and GitHub",
    type: "choice",
    prompt: "Your project produces molecular dynamics trajectories (<code>*.xtc</code>, <code>*.dcd</code>) of several GB inside the repository folder. What should you do with them?",
    options: [
      "Add them to .gitignore and keep them in data storage (cluster, Zenodo…), versioning only the code and small input files",
      "Commit them like any other file so that they are kept safe",
      "Compress them into a ZIP and commit that",
      "Commit them on a separate branch so that they do not affect main"
    ],
    answer: 0,
    explanation: "Git is designed for text files that change gradually. Large binary files bloat the history forever, and GitHub rejects files over 100 MB. With <code>.gitignore</code>, git ignores them. Large data belongs in a data repository, which can also give it a DOI, or in Git LFS if it really must be versioned.",
    link: { text: "Ignoring files (GitHub Docs)", url: "https://docs.github.com/en/get-started/getting-started-with-git/ignoring-files" }
  },
  {
    block: "Git and GitHub",
    type: "choice",
    prompt: "After a <code>git pull</code>, the file <code>params.py</code> contains this fragment. What has happened, and how do you fix it?",
    code: "<<<<<<< HEAD\ntemperature = 300\n=======\ntemperature = 310\n>>>>>>> origin/main",
    options: [
      "There is a merge conflict: edit the file, keep the correct value, remove the markers, then git add and git commit",
      "The file is corrupted and the repository must be cloned again",
      "Git has kept both versions and will automatically keep the most recent one when you commit",
      "Running git push is enough: GitHub will resolve it"
    ],
    answer: 0,
    explanation: "You (<code>HEAD</code>) and someone else (<code>origin/main</code>) changed the same line, and git cannot decide which change is right. You must choose (or combine) the correct content, remove the <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>, <code>=======</code> and <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> lines, and commit the result. If you do not know which value is right, ask whoever made the other change.",
    link: { text: "Pro Git: basic merge conflicts", url: "https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging#_basic_merge_conflicts" }
  },
  {
    block: "Git and GitHub",
    type: "choice",
    prompt: "You realise that two days ago you pushed a commit to GitHub with an API key (or a password) written in a configuration file. What is the first thing you should do?",
    options: [
      "Revoke the key and create a new one; then remove it from the code (e.g. use environment variables) and, if needed, clean the history",
      "Delete the line and make a new commit, so it is no longer visible",
      "Make the repository private and forget about it",
      "Rewrite the history to remove it (git filter-repo) and push --force: that is enough"
    ],
    answer: 0,
    explanation: "Everything you push stays in the git history: a new commit does not remove it from earlier ones, and public repositories are scanned automatically for keys within minutes. Treat the key as compromised and revoke it. To prevent this, keep secrets out of the repository (environment variables, <code>.env</code> files listed in <code>.gitignore</code>).",
    link: { text: "Removing sensitive data (GitHub Docs)", url: "https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository" }
  },

  // ---------------------------------------------------------------- Development tools and AI
  {
    block: "Development tools and AI",
    type: "choice",
    prompt: "A Jupyter notebook has three cells, in this order: <code>x = 1</code>, <code>x = x + 1</code> and <code>print(x)</code>. You run the first one, then the second one <em>twice</em>, and finally the third. What is printed?",
    options: ["3", "2", "1", "4"],
    answer: 0,
    explanation: "The kernel keeps its state according to the <em>order in which you run</em> the cells, not their position in the notebook: 1 → 2 → 3. That is why, before sharing a notebook or using its results, you should <b>Restart &amp; Run All</b> and check that everything reproduces from top to bottom.",
    link: { text: "Jupyter documentation", url: "https://docs.jupyter.org/en/latest/" }
  },
  {
    block: "Development tools and AI",
    type: "choice",
    prompt: "In the terminal, with the conda environment <code>cbbl</code> activated, your script works. But when you run it from Visual Studio Code you get <code>ModuleNotFoundError: No module named 'pandas'</code>. What is the most likely cause?",
    options: [
      "VS Code is using a different Python interpreter: select the cbbl environment with «Python: Select Interpreter»",
      "pandas is not compatible with VS Code",
      "You need to add import sys at the top of the script so that VS Code finds the packages",
      "VS Code only finds packages if the script is in the folder where they were installed"
    ],
    answer: 0,
    explanation: "Each environment (conda, venv…) has its own packages. VS Code runs your code with the selected interpreter, shown in the status bar; if it is not the environment where pandas is installed, pandas is not found. The same happens with a notebook's kernel.",
    link: { text: "Python environments in VS Code", url: "https://code.visualstudio.com/docs/python/environments" }
  },
  {
    block: "Development tools and AI",
    type: "choice",
    prompt: "You want to edit and run code directly on the cluster from VS Code on your laptop, with the cluster's file explorer and terminal built in. What is the usual way to do it?",
    options: [
      "Connect with the Remote - SSH extension",
      "Copy the files with scp after each change and run them through ssh",
      "Install the desktop version of VS Code on every compute node",
      "Open an ssh session in the VS Code terminal and edit the files with nano"
    ],
    answer: 0,
    explanation: "Remote - SSH opens a VS Code session that works on the remote machine's file system and terminal, with your laptop acting only as the interface. Copying with scp also works, but it is slow and you easily end up with out-of-sync versions. Remember that heavy calculations must go through the job scheduler, not run on the login node.",
    link: { text: "VS Code Remote - SSH", url: "https://code.visualstudio.com/docs/remote/ssh" }
  },
  {
    block: "Development tools and AI",
    type: "choice",
    prompt: "An AI coding assistant (Claude, Codex, Copilot…) writes you a function that computes the RMSD between two structures. The code runs without errors. What should you do before using it for your results?",
    options: [
      "Read it until you understand it and test it on cases with a known answer (e.g. a structure against itself must give 0)",
      "Nothing: if it runs without errors, it is correct",
      "Ask the same AI whether the code is correct and use it if it says yes",
      "Compare its output with what another AI gives for the same problem"
    ],
    answer: 0,
    explanation: "Code can run perfectly and still compute the wrong thing (e.g. without superimposing the structures first, or with atoms in a different order). You are responsible for your results: understand the code, write tests with known cases, and compare it with a reference implementation (MDAnalysis, MDTraj…) when one exists.",
    link: { text: "Testing with pytest", url: "https://docs.pytest.org/en/stable/getting-started.html" }
  },
  {
    block: "Development tools and AI",
    type: "choice",
    prompt: "An AI <em>co-scientist</em> or deep-research system proposes a new hypothesis about an enzyme's mechanism and supports it with five papers. What is the right attitude?",
    options: [
      "Check that the papers exist and really say what is claimed, and treat the hypothesis as a proposal to be tested",
      "Cite the five papers directly in your thesis, since the AI has already read them",
      "Cite it as the AI's hypothesis and use the papers as given, since references can always be checked later",
      "Accept it if the AI reports a high confidence"
    ],
    answer: 0,
    explanation: "These tools can be very useful to explore ideas and literature, but they make mistakes: they can invent or misattribute references, or mix up results. Read the original sources before citing them, and design the calculations or experiments that would put the hypothesis to the test.",
    link: null
  },
  {
    block: "Development tools and AI",
    type: "choice",
    prompt: "You are working with unpublished patient data from a collaborative project. You would like a cloud-based AI assistant to help you analyse it. What should you do first?",
    options: [
      "Check what the data agreement, the regulations (GDPR) and the tool's terms allow; if it is not clear, do not upload the data, and at most use synthetic or anonymised data",
      "Nothing special: AI tools never store what you type",
      "Deleting the conversation when you finish is enough",
      "Just remove the column with the patients' names"
    ],
    answer: 0,
    explanation: "Personal and unpublished data are covered by agreements and regulations. Each service has different terms about what it does with your input, and deleting the conversation does not undo having sent it. Removing one column does not guarantee anonymity either. If in doubt, ask your supervisor. You can still get the AI's help writing the code by using a mock dataset.",
    link: null
  },

  // ---------------------------------------------------------------- Quantitative foundations
  {
    block: "Quantitative foundations",
    type: "choice",
    prompt: "The concentration of a species follows <code>dx/dt = −k·x</code>, with <code>x(0) = x₀</code> and <code>k &gt; 0</code>. What is the solution?",
    options: ["x(t) = x₀·e^(−k·t)", "x(t) = x₀ − k·t", "x(t) = x₀·e^(k·t)", "x(t) = x₀ / (1 + k·t)"],
    answer: 0,
    explanation: "This is first-order kinetics: the rate of change is proportional to the amount present, which gives an exponential decay. The half-life is <code>ln 2 / k</code>. The expression <code>x₀ / (1 + k·t)</code> corresponds to second-order kinetics.",
    link: { text: "Rate equation (Wikipedia)", url: "https://en.wikipedia.org/wiki/Rate_equation" }
  },
  {
    block: "Quantitative foundations",
    type: "choice",
    prompt: "A protein has two conformational states, A and B, with <code>G<sub>B</sub> − G<sub>A</sub> = 5.7 kJ/mol</code> at 298 K (<code>RT ≈ 2.48 kJ/mol</code>). Approximately, what is the population ratio <code>[A]/[B]</code> at equilibrium?",
    options: ["≈ 10", "≈ 2.3", "≈ 1 (both states equally populated)", "≈ 0.1"],
    answer: 0,
    explanation: "From the Boltzmann distribution, <code>[A]/[B] = exp(ΔG/RT) = exp(5.7/2.48) ≈ e^2.3 ≈ 10</code>. A useful rule of thumb: at room temperature, every ~5.7 kJ/mol (≈1.36 kcal/mol) is a factor of 10 in population or in the equilibrium constant.",
    link: { text: "Boltzmann distribution (Wikipedia)", url: "https://en.wikipedia.org/wiki/Boltzmann_distribution" }
  }
];
