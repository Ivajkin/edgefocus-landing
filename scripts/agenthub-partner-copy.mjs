export const copy = {
  en: {
    nav: 'Partner publishing guide', skip: 'Skip to content', partners: 'EdgeFocus partners',
    fast: 'Ready to publish? Start your listing', back: 'Previous step', sample: 'Illustrative listing',
    privacy: 'Privacy policy', signIn: 'Already have an account? Sign in', apply: 'Apply for a joint integration project',
    browse: 'Browse the live marketplace', routeTitle: 'Publishing guide',
    stages: [
      {
        label: 'Invitation', title: 'Bring your integration to AgentHub.',
        intro: 'Build tools that help teams get work done? Publish your EdgeFocus integration so teams can see what it does, review its terms and find out how to connect.',
        panel: 'What a listing gives customers',
        items: [
          ['A reason to connect', 'See which workflow the integration improves.'],
          ['A way to get started', 'Find setup instructions, permissions and support in one place.'],
          ['Clear terms', 'See whether the integration is free or paid before visiting the vendor.'],
        ],
        next: 'Check if your integration fits',
      },
      {
        label: 'Customer need', title: 'Which handoff keeps repeating?',
        intro: 'An integration is easiest to understand when it solves a recurring job. Identify the user, the trigger and what should happen in EdgeFocus.',
        panel: 'Signs you have a use case',
        items: [
          ['Work starts elsewhere', 'A request in another tool should become an assigned task.'],
          ['Teams enter the same data twice', 'The source and destination are clear, and copying happens often.'],
          ['A status change needs follow-up', 'An update should prompt a documented next action.'],
        ],
        next: 'Choose how to connect',
      },
      {
        label: 'Connection', title: 'Match the connection to the workflow.',
        intro: 'Choose a connection type you can document and support. Each customer authorizes their own access through the applicable EdgeFocus controls.',
        panel: 'Supported integration types',
        items: [
          ['API', 'Use documented endpoints for a defined workflow with scoped access.'],
          ['MCP', 'Connect an assistant to supported EdgeFocus capabilities with explicit authorization.'],
          ['Webhook', 'Start a workflow when an event occurs in a connected system.'],
        ],
        next: 'See a listing example',
      },
      {
        label: 'Listing example', title: 'Show the result customers can expect.',
        intro: 'A clear listing explains the trigger, the result and the setup. Signed-in EdgeFocus users can search published cards and follow the vendor’s links.',
        panel: 'Support request to EdgeFocus task',
        items: [
          ['Workflow', 'Turn incoming support requests into tasks with an owner and a reference to the original request.'],
          ['Setup', 'Choose a destination project and follow the vendor’s setup guide.'],
          ['Access', 'Explain which permissions are needed and how to revoke them.'],
        ],
        next: 'Review the publishing terms',
      },
      {
        label: 'Terms', title: 'Know the publishing terms.',
        intro: 'You set the price, document the setup and support your integration. Customers purchase paid integrations directly from the vendor.',
        panel: 'Developer plans',
        items: [
          ['Developer Free', 'Publish up to 3 integrations, free or paid.'],
          ['Developer Pro', 'Publish up to 25 integrations. Included in active EdgeFocus Pro, Ultra, Max and Team plans.'],
          ['Listing visibility', 'Save a private draft, preview it, then explicitly publish it to the signed-in catalog.'],
        ],
        next: 'Prepare your listing',
      },
      {
        label: 'Preparation', title: 'Have these details ready.',
        intro: 'You can save a draft with just a name. Gather the remaining details before you preview and publish.',
        panel: 'Publication checklist',
        items: [
          ['Vendor identity', 'A public vendor name and a private contact email. A public website is optional.'],
          ['Integration details', 'A name, short summary, description and connection type.'],
          ['Customer links', 'HTTPS links for setup, documentation, privacy and support.'],
          ['Pricing', 'For paid integrations, add the amount, currency, billing period and purchase URL.'],
        ],
        next: 'Continue to publishing',
      },
      {
        label: 'Publishing', title: 'Publish your integration.',
        intro: 'Open the developer workspace, create a vendor profile and save your draft. Preview what customers will see, then choose Publish integration to make it visible in the marketplace.',
        panel: 'Planning a joint project?',
        items: [
          ['Describe the opportunity', 'Tell Edge what the integration does, who needs it and what you would like to build together.'],
          ['Use the technology application', 'Your application goes to the Edge team for review. You can publish independently through the developer workspace.'],
        ],
        next: 'Start in the developer workspace',
      },
    ],
  },
  ru: {
    nav: 'Путь к публикации', skip: 'К содержанию', partners: 'Партнёрам EdgeFocus',
    fast: 'Интеграция готова? Начать публикацию', back: 'Предыдущий шаг', sample: 'Пример карточки',
    privacy: 'Политика конфиденциальности', signIn: 'Уже есть аккаунт? Войти', apply: 'Подать заявку на совместную интеграцию',
    browse: 'Открыть действующий маркетплейс', routeTitle: 'Путь к публикации',
    stages: [
      {
        label: 'Приглашение', title: 'Опубликуйте свою интеграцию в AgentHub.',
        intro: 'Создаёте инструменты для работы команд? Разместите интеграцию с EdgeFocus, чтобы пользователи могли понять её пользу, изучить условия и узнать, как её подключить.',
        panel: 'Что клиент увидит в карточке',
        items: [
          ['Что изменится в работе', 'Какой процесс станет проще после подключения.'],
          ['Как подключиться', 'Настройка, разрешения и поддержка собраны в одном месте.'],
          ['Условия', 'Клиент видит, бесплатная интеграция или платная, до перехода на сайт вендора.'],
        ],
        next: 'Проверить, подходит ли интеграция',
      },
      {
        label: 'Задача клиента', title: 'Какое действие команда повторяет вручную?',
        intro: 'Интеграцию проще объяснить на одном повторяющемся сценарии. Определите, кто выполняет работу, с чего она начинается и что должно произойти в EdgeFocus.',
        panel: 'Признаки подходящего сценария',
        items: [
          ['Работа начинается в другом сервисе', 'Из входящей заявки нужно создать задачу и назначить ответственного.'],
          ['Данные копируют вручную', 'Источник и место назначения известны, перенос приходится повторять.'],
          ['За изменением статуса следует действие', 'Команде нужно зафиксировать следующий шаг по событию.'],
        ],
        next: 'Выбрать способ подключения',
      },
      {
        label: 'Подключение', title: 'Подберите подключение под задачу.',
        intro: 'Выберите способ, который сможете описать и поддерживать. Каждый клиент предоставляет доступ через соответствующие настройки EdgeFocus.',
        panel: 'Поддерживаемые типы интеграций',
        items: [
          ['API', 'Используйте документированные методы для конкретного процесса с ограниченными правами доступа.'],
          ['MCP', 'Подключите ассистента к поддерживаемым возможностям EdgeFocus с явным разрешением.'],
          ['Вебхук', 'Запускайте процесс по событию в подключённой системе.'],
        ],
        next: 'Посмотреть пример карточки',
      },
      {
        label: 'Пример карточки', title: 'Покажите результат для клиента.',
        intro: 'Карточка объясняет, что запускает интеграцию, какой результат она даёт и как настроить подключение. После входа в EdgeFocus пользователи могут искать опубликованные карточки и переходить по ссылкам вендоров.',
        panel: 'Обращение в поддержку → задача EdgeFocus',
        items: [
          ['Сценарий', 'Создаёт из обращения задачу с ответственным и ссылкой на оригинал.'],
          ['Настройка', 'Выберите проект для задач и следуйте инструкции вендора.'],
          ['Доступ', 'Укажите, какие права нужны и как их отозвать.'],
        ],
        next: 'Посмотреть условия публикации',
      },
      {
        label: 'Условия', title: 'Узнайте условия публикации.',
        intro: 'Вы назначаете цену, описываете подключение и поддерживаете интеграцию. Клиенты оплачивают платные интеграции напрямую вендору.',
        panel: 'Тарифы разработчика',
        items: [
          ['Developer Free', 'До 3 опубликованных интеграций, бесплатных или платных.'],
          ['Developer Pro', 'До 25 опубликованных интеграций. Включён в действующие подписки EdgeFocus Pro, Ultra, Max и Team.'],
          ['Видимость карточки', 'Сохраните закрытый черновик, проверьте карточку и опубликуйте её в каталоге для пользователей EdgeFocus.'],
        ],
        next: 'Подготовить карточку',
      },
      {
        label: 'Подготовка', title: 'Соберите данные для карточки.',
        intro: 'Черновик можно сохранить с одним названием. Перед проверкой и публикацией подготовьте остальные поля.',
        panel: 'Что понадобится для публикации',
        items: [
          ['Профиль вендора', 'Публичное имя и закрытый контактный email. Сайт можно добавить по желанию.'],
          ['Интеграция', 'Название, краткое и полное описание, тип подключения.'],
          ['Ссылки для клиента', 'HTTPS-ссылки на настройку, документацию, политику конфиденциальности и поддержку.'],
          ['Стоимость', 'Для платной интеграции укажите сумму, валюту, период оплаты и ссылку на покупку.'],
        ],
        next: 'Перейти к публикации',
      },
      {
        label: 'Публикация', title: 'Опубликуйте интеграцию.',
        intro: 'Откройте кабинет разработчика, создайте профиль вендора и сохраните черновик. Проверьте карточку и нажмите «Опубликовать интеграцию», чтобы она появилась в маркетплейсе.',
        panel: 'Планируете совместный проект?',
        items: [
          ['Опишите идею', 'Расскажите команде Edge, какую задачу решает интеграция, кому она нужна и что вы предлагаете сделать вместе.'],
          ['Выберите технологическое партнёрство', 'Вашу заявку рассмотрит команда Edge. Для самостоятельной публикации доступен кабинет разработчика.'],
        ],
        next: 'Начать в кабинете разработчика',
      },
    ],
  },
};
